import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { getSlotByPath } from "@/lib/image-slots";
import { commitFileToMain } from "@/lib/github-commit";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
// Tous les emplacements sont des .jpg : on n'accepte que du JPEG pour que le
// contenu commité corresponde à l'extension (et à ce que sert Vercel).
const ALLOWED_TYPES = ["image/jpeg"];

export async function POST(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(session)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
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

  const contentBase64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const result = await commitFileToMain({
    path: slot.path,
    contentBase64,
    message: `Admin : remplacement de ${slot.path}`,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error:
          result.reason === "not_configured"
            ? "Remplacement non configuré (GITHUB_TOKEN / GITHUB_REPO manquants)."
            : "Échec du commit GitHub. Vérifie le token et réessaie.",
      },
      { status: result.reason === "not_configured" ? 500 : 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    message:
      "Image remplacée. Le site sera à jour dans environ une minute (redéploiement Vercel automatique).",
  });
}
