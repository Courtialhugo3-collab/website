import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { commitFileToMain, toBase64 } from "@/lib/github-commit";
import { SETTINGS_FILE_PATH, type SiteSettings } from "@/lib/site-settings";

const MAX_SUBJECT_LENGTH = 150;
const MAX_BODY_LENGTH = 3000;

function isBool(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isStr(value: unknown): value is string {
  return typeof value === "string";
}

function isDateOrEmpty(value: unknown): value is string {
  return (
    value === "" || (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value))
  );
}

export async function POST(request: NextRequest) {
  const session = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(session)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  // Validation stricte de la structure reçue.
  const autoReply = (body as Record<string, unknown> | null)?.autoReply as
    | Record<string, unknown>
    | undefined;
  const absence = autoReply?.absence as Record<string, unknown> | undefined;
  if (!autoReply || !absence) {
    return NextResponse.json({ error: "Structure de réglages invalide." }, { status: 400 });
  }

  const { enabled, subject, body: bodyText } = autoReply;
  const {
    enabled: absenceEnabled,
    message: absenceMessage,
    returnDate,
  } = absence;

  if (
    !isBool(enabled) ||
    !isStr(subject) ||
    !isStr(bodyText) ||
    !isBool(absenceEnabled) ||
    !isStr(absenceMessage) ||
    !isDateOrEmpty(returnDate)
  ) {
    return NextResponse.json({ error: "Types de champs invalides." }, { status: 400 });
  }
  if (subject.trim().length === 0) {
    return NextResponse.json({ error: "Le sujet ne peut pas être vide." }, { status: 400 });
  }
  if (subject.length > MAX_SUBJECT_LENGTH || bodyText.length > MAX_BODY_LENGTH) {
    return NextResponse.json({ error: "Sujet ou message trop long." }, { status: 400 });
  }
  if (absenceMessage.length > MAX_BODY_LENGTH) {
    return NextResponse.json({ error: "Message d'absence trop long." }, { status: 400 });
  }

  const settings: SiteSettings = {
    autoReply: {
      enabled,
      subject: subject.trim(),
      body: bodyText,
      absence: {
        enabled: absenceEnabled,
        message: absenceMessage,
        returnDate,
      },
    },
  };

  const content = JSON.stringify(settings, null, 2) + "\n";
  const result = await commitFileToMain({
    path: SETTINGS_FILE_PATH,
    contentBase64: toBase64(content),
    message: "Admin : mise à jour des réglages e-mail",
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error:
          result.reason === "not_configured"
            ? "Enregistrement non configuré (GITHUB_TOKEN / GITHUB_REPO manquants)."
            : "Échec du commit GitHub. Vérifie le token et réessaie.",
      },
      { status: result.reason === "not_configured" ? 500 : 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    message:
      "Réglages enregistrés. Le site sera à jour dans environ une minute (redéploiement Vercel automatique).",
  });
}
