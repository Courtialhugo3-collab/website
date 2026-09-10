import { Resend } from "resend";
import { siteConfig } from "./site-config";

export type ContactPayload = {
  nom: string;
  telephone: string;
  email: string;
  adresse: string;
  message: string;
};

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

const fromAddress = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
const toAddress = process.env.CONTACT_TO_EMAIL || siteConfig.email;

export async function sendContactNotification(payload: ContactPayload) {
  const resend = getResendClient();
  if (!resend) {
    throw new Error(
      "RESEND_API_KEY manquante : configurez .env.local (voir README.md) pour activer l'envoi d'e-mails."
    );
  }

  await resend.emails.send({
    from: `${siteConfig.name} <${fromAddress}>`,
    to: toAddress,
    reply_to: payload.email,
    subject: `Nouvelle demande de devis — ${payload.nom}`,
    html: `
      <h2>Nouvelle demande de devis</h2>
      <p><strong>Nom :</strong> ${escapeHtml(payload.nom)}</p>
      <p><strong>Téléphone :</strong> ${escapeHtml(payload.telephone)}</p>
      <p><strong>E-mail :</strong> ${escapeHtml(payload.email)}</p>
      <p><strong>Adresse du chantier :</strong> ${escapeHtml(payload.adresse)}</p>
      <p><strong>Message :</strong></p>
      <p>${escapeHtml(payload.message).replace(/\n/g, "<br />")}</p>
    `,
  });
}

export async function sendContactAutoReply(payload: ContactPayload) {
  const resend = getResendClient();
  if (!resend) return;

  await resend.emails.send({
    from: `${siteConfig.name} <${fromAddress}>`,
    to: payload.email,
    subject: `Nous avons bien reçu votre demande — ${siteConfig.name}`,
    html: `
      <p>Bonjour ${escapeHtml(payload.nom)},</p>
      <p>Nous avons bien reçu votre demande de devis pour votre projet de clôture.
      Notre équipe revient vers vous rapidement pour en discuter.</p>
      <p>À bientôt,<br />L'équipe ${siteConfig.name}<br />${siteConfig.phoneDisplay}</p>
    `,
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
