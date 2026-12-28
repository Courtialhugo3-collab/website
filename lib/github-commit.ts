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
