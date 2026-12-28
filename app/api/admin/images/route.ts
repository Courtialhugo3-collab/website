import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { getSlotByPath } from "@/lib/image-slots";
import { commitFileToMain, deleteFileFromMain } from "@/lib/github-commit";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
const DEFAULT_TYPES = ["image/jpeg"];

function typeLabel(mime: string) {
  return mime.replace("image/", "").toUpperCase();
}

function commitErrorResponse(result: {
  ok: boolean;
  reason?: "not_configured" | "github_error";
}) {
  const notConfigured = result.reason === "not_configured";
  return NextResponse.json(
    {
      error: notConfigured
        ? "Opération non configurée (GITHUB_TOKEN / GITHUB_REPO manquants)."
        : "Échec du commit GitHub. Vérifie le token et réessaie.",
    },
    { status: notConfigured ? 500 : 502 }
  );
}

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
  const allowedTypes = slot.acceptedTypes ?? DEFAULT_TYPES;
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      {
        error: `Format non supporté pour cet emplacement (attendu : ${allowedTypes
          .map(typeLabel)
          .join(" ou ")}).`,
      },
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

  if (!result.ok) return commitErrorResponse(result);

  return NextResponse.json({
    ok: true,
    message:
      "Image remplacée. Le site sera à jour dans environ une minute (redéploiement Vercel automatique).",
  });
}

export async function DELETE(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(session)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const slotPath = new URL(request.url).searchParams.get("slot");
  const slot = slotPath ? getSlotByPath(slotPath) : undefined;
  if (!slot) {
    return NextResponse.json({ error: "Emplacement inconnu." }, { status: 400 });
  }
  if (!slot.optional) {
    return NextResponse.json(
      { error: "Cet emplacement est obligatoire et ne peut pas être supprimé." },
      { status: 400 }
    );
  }

  const result = await deleteFileFromMain({
    path: slot.path,
    message: `Admin : suppression de ${slot.path}`,
  });

  if (!result.ok) return commitErrorResponse(result);

  return NextResponse.json({
    ok: true,
    message:
      "Image supprimée. Le texte « BCB Clôture » sera de nouveau affiché dans environ une minute.",
  });
}
