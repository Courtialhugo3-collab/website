const GITHUB_API_URL = "https://api.github.com";

export type CommitResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "github_error" };

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

export function toBase64(text: string) {
  return Buffer.from(text, "utf-8").toString("base64");
}

export type ReadResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: "not_configured" | "github_error" | "not_found" };

/**
 * Lit et parse un fichier JSON directement depuis GitHub (pas depuis le bundle) :
 * garantit de travailler sur l'état à jour même pendant la minute de
 * redéploiement qui suit une modification via /admin.
 */
export async function readJsonFile<T>(path: string): Promise<ReadResult<T>> {
  const config = getConfig();
  if (!config) return { ok: false, reason: "not_configured" };
  const res = await fetch(
    `${GITHUB_API_URL}/repos/${config.repo}/contents/${path}`,
    { headers: githubHeaders(config.token) }
  );
  if (res.status === 404) return { ok: false, reason: "not_found" };
  if (!res.ok) {
    console.error("Erreur GitHub (lecture JSON) :", res.status, await res.text());
    return { ok: false, reason: "github_error" };
  }
  const data = (await res.json()) as { content?: string };
  if (!data.content) return { ok: false, reason: "github_error" };
  try {
    const text = Buffer.from(data.content, "base64").toString("utf-8");
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return { ok: false, reason: "github_error" };
  }
}

/** Sérialise et committe un fichier JSON (indentation 2 espaces). */
export async function writeJsonFile(
  path: string,
  data: unknown,
  message: string
): Promise<CommitResult> {
  return commitFileToMain({
    path,
    contentBase64: toBase64(JSON.stringify(data, null, 2) + "\n"),
    message,
  });
}

type ShaResult = { sha: string } | { notFound: true } | { error: true };

async function getFileSha(
  token: string,
  repo: string,
  path: string
): Promise<ShaResult> {
  const res = await fetch(
    `${GITHUB_API_URL}/repos/${repo}/contents/${path}`,
    { headers: githubHeaders(token) }
  );
  if (res.ok) {
    const data = (await res.json()) as { sha?: string };
    return data.sha ? { sha: data.sha } : { error: true };
  }
  if (res.status === 404) return { notFound: true };
  console.error("Erreur GitHub (lecture) :", res.status, await res.text());
  return { error: true };
}

function getConfig() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  return token && repo ? { token, repo } : null;
}

/**
 * Committe un fichier (création ou remplacement) sur la branche main du repo
 * configuré via GITHUB_TOKEN / GITHUB_REPO. Le push déclenche automatiquement
 * le redéploiement Vercel.
 */
export async function commitFileToMain(options: {
  path: string;
  contentBase64: string;
  message: string;
}): Promise<CommitResult> {
  const config = getConfig();
  if (!config) return { ok: false, reason: "not_configured" };
  const { token, repo } = config;

  const shaResult = await getFileSha(token, repo, options.path);
  if ("error" in shaResult) return { ok: false, reason: "github_error" };
  const sha = "sha" in shaResult ? shaResult.sha : undefined;

  const putRes = await fetch(
    `${GITHUB_API_URL}/repos/${repo}/contents/${options.path}`,
    {
      method: "PUT",
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({
        message: options.message,
        content: options.contentBase64,
        ...(sha ? { sha } : {}),
        branch: "main",
      }),
    }
  );
  if (!putRes.ok) {
    console.error("Erreur GitHub (commit) :", putRes.status, await putRes.text());
    return { ok: false, reason: "github_error" };
  }
  return { ok: true };
}

/**
 * Supprime un fichier de la branche main. Idempotent : si le fichier est déjà
 * absent, retourne un succès. Déclenche le redéploiement Vercel.
 */
export async function deleteFileFromMain(options: {
  path: string;
  message: string;
}): Promise<CommitResult> {
  const config = getConfig();
  if (!config) return { ok: false, reason: "not_configured" };
  const { token, repo } = config;

  const shaResult = await getFileSha(token, repo, options.path);
  if ("error" in shaResult) return { ok: false, reason: "github_error" };
  if ("notFound" in shaResult) return { ok: true }; // déjà absent

  const delRes = await fetch(
    `${GITHUB_API_URL}/repos/${repo}/contents/${options.path}`,
    {
      method: "DELETE",
      headers: { ...githubHeaders(token), "Content-Type": "application/json" },
      body: JSON.stringify({
        message: options.message,
        sha: shaResult.sha,
        branch: "main",
      }),
    }
  );
  if (!delRes.ok) {
    console.error("Erreur GitHub (suppression) :", delRes.status, await delRes.text());
    return { ok: false, reason: "github_error" };
  }
  return { ok: true };
}
