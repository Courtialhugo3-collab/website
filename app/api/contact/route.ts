import { NextRequest, NextResponse } from "next/server";
import { sendContactAutoReply, sendContactNotification } from "@/lib/mailer";
import { isAllowed } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  // Anti-flood : 5 soumissions max par heure et par IP.
  // Fail-open si Redis n'est pas configuré (voir lib/rate-limit.ts).
  if (!(await isAllowed(request, "contact", 5, "1 h"))) {
    return NextResponse.json(
      {
        error:
          "Trop de tentatives. Merci de réessayer dans un moment ou de nous appeler directement.",
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const { nom, telephone, email, adresse, message, website, startedAt } = body as Record<
    string,
    string
  >;

  // Honeypot : un vrai visiteur ne remplit jamais ce champ caché.
  if (website) {
    return NextResponse.json({ ok: true });
  }

  // Anti-spam : startedAt est posé côté client à l'affichage du formulaire.
  // On l'exige présent et borné (2 s à 24 h) — un bot qui l'omet ou le forge
  // grossièrement est rejeté. Reste contournable par un bot déterminé :
  // c'est un filtre contre les bots naïfs, pas une barrière principale
  // (celle-ci = rate limiting par IP).
  const startedAtMs = Number(startedAt);
  if (typeof startedAt !== "string" || !Number.isFinite(startedAtMs)) {
    return NextResponse.json({ error: "Formulaire invalide." }, { status: 400 });
  }
  const elapsed = Date.now() - startedAtMs;
  if (elapsed < 2000 || elapsed > 86_400_000) {
    return NextResponse.json(
      { error: "Formulaire soumis trop rapidement ou session expirée. Merci de réessayer." },
      { status: 400 }
    );
  }

  if (!nom || !telephone || !email || !adresse || !message) {
    return NextResponse.json({ error: "Merci de remplir tous les champs." }, { status: 400 });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  }

  // Limites de longueur (anti-spam + protection des e-mails générés).
  if (
    nom.length > 100 ||
    telephone.length > 30 ||
    email.length > 254 ||
    adresse.length > 200 ||
    message.length > 2000
  ) {
    return NextResponse.json({ error: "Un ou plusieurs champs sont trop longs." }, { status: 400 });
  }

  // Rejet des caractères de contrôle : defense-in-depth contre l'injection
  // d'en-têtes e-mail (nodemailer neutralise déjà les CRLF, on ne compte pas
  // dessus uniquement). nom/telephone/email/adresse : TOUS les caractères de
  // contrôle sont refusés (y compris \r \n \t). Le message autorise \n et \t
  // (sauts de ligne légitimes) mais refuse \r et les autres.
  const controlChars = /[\x00-\x1F\x7F]/;
  const controlCharsInMessage = /[\x00-\x08\x0B-\x1F\x7F]/;
  if (
    controlChars.test(nom) ||
    controlChars.test(telephone) ||
    controlChars.test(email) ||
    controlChars.test(adresse) ||
    controlCharsInMessage.test(message)
  ) {
    return NextResponse.json({ error: "Caractères invalides dans le formulaire." }, { status: 400 });
  }

  const payload = { nom, telephone, email, adresse, message };

  try {
    await sendContactNotification(payload);
    await sendContactAutoReply(payload);
  } catch (error) {
    console.error("Erreur envoi e-mail:", error);
    const isConfigError =
      error instanceof Error && error.message.includes("SMTP");
    return NextResponse.json(
      {
        error: isConfigError
          ? "L'envoi d'e-mails n'est pas encore configuré (voir README.md)."
          : "Une erreur est survenue lors de l'envoi. Merci de réessayer ou de nous appeler directement.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
