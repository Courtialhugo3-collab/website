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
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) return { ok: false, reason: "not_configured" };

  const contentsUrl = `${GITHUB_API_URL}/repos/${repo}/contents/${options.path}`;

  // 1. Récupérer le sha du fichier existant (obligatoire pour le remplacer).
  const getRes = await fetch(contentsUrl, { headers: githubHeaders(token) });
  let sha: string | undefined;
  if (getRes.ok) {
    const data = (await getRes.json()) as { sha?: string };
    sha = data.sha;
  } else if (getRes.status !== 404) {
    console.error("Erreur GitHub (lecture) :", getRes.status, await getRes.text());
    return { ok: false, reason: "github_error" };
  }

  // 2. Commiter le nouveau contenu.
  const putRes = await fetch(contentsUrl, {
    method: "PUT",
    headers: { ...githubHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: options.message,
      content: options.contentBase64,
      ...(sha ? { sha } : {}),
      branch: "main",
    }),
  });
  if (!putRes.ok) {
    console.error("Erreur GitHub (commit) :", putRes.status, await putRes.text());
    return { ok: false, reason: "github_error" };
  }
  return { ok: true };
}
