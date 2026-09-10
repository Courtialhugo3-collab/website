import { NextRequest, NextResponse } from "next/server";
import { sendContactAutoReply, sendContactNotification } from "@/lib/resend";

export async function POST(request: NextRequest) {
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

  // Anti-spam simple : une soumission en moins de 2s après affichage est suspecte.
  if (typeof startedAt === "string") {
    const elapsed = Date.now() - Number(startedAt);
    if (Number.isFinite(elapsed) && elapsed < 2000) {
      return NextResponse.json({ error: "Formulaire soumis trop rapidement." }, { status: 400 });
    }
  }

  if (!nom || !telephone || !email || !adresse || !message) {
    return NextResponse.json({ error: "Merci de remplir tous les champs." }, { status: 400 });
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return NextResponse.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  }

  const payload = { nom, telephone, email, adresse, message };

  try {
    await sendContactNotification(payload);
    await sendContactAutoReply(payload);
  } catch (error) {
    console.error("Erreur envoi Resend:", error);
    const isConfigError = error instanceof Error && error.message.includes("RESEND_API_KEY");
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
