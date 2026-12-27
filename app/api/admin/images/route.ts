import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { getSlotByPath } from "@/lib/image-slots";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
// Tous les emplacements sont des .jpg : on n'accepte que du JPEG pour que le
// contenu commité corresponde à l'extension (et à ce que sert Vercel).
const ALLOWED_TYPES = ["image/jpeg"];

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

export async function POST(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(session)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // format "proprietaire/nom-du-repo"
  if (!token || !repo) {
    return NextResponse.json(
      { error: "Remplacement non configuré (GITHUB_TOKEN / GITHUB_REPO manquants)." },
      { status: 500 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const slotPath = formData.get("slot");
  const file = formData.get("file");
  if (typeof slotPath !== "string" || !(file instanceof File)) {
    return NextResponse.json({ error: "Emplacement ou fichier manquant." }, { status: 400 });
  }

  // Liste blanche : impossible de commiter ailleurs que les emplacements prévus.
  const slot = getSlotByPath(slotPath);
  if (!slot) {
    return NextResponse.json({ error: "Emplacement inconnu." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Format non supporté : utilise une image JPEG (.jpg)." },
      { status: 400 }
    );
  }
  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "Image trop lourde (5 Mo maximum)." }, { status: 400 });
  }

  const content = Buffer.from(await file.arrayBuffer()).toString("base64");
  const contentsUrl = `https://api.github.com/repos/${repo}/contents/${slot.path}`;

  // 1. Récupérer le sha du fichier existant (obligatoire pour le remplacer).
  const getRes = await fetch(contentsUrl, { headers: githubHeaders(token) });
  let sha: string | undefined;
  if (getRes.ok) {
    const data = (await getRes.json()) as { sha?: string };
    sha = data.sha;
  } else if (getRes.status !== 404) {
    console.error("Erreur GitHub (lecture):", getRes.status, await getRes.text());
    return NextResponse.json(
      { error: "Erreur GitHub lors de la lecture du fichier existant." },
      { status: 502 }
    );
  }

  // 2. Commiter la nouvelle image sur main → déclenche le redéploiement Vercel.
  const putRes = await fetch(contentsUrl, {
    method: "PUT",
    headers: { ...githubHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `Admin : remplacement de ${slot.path}`,
      content,
      ...(sha ? { sha } : {}),
      branch: "main",
    }),
  });
  if (!putRes.ok) {
    console.error("Erreur GitHub (commit):", putRes.status, await putRes.text());
    return NextResponse.json(
      { error: "Échec du commit GitHub. Vérifie le token et réessaie." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Image remplacée. Le site sera à jour dans environ une minute (redéploiement Vercel automatique).",
  });
}
