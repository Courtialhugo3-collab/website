import nodemailer from "nodemailer";
import { siteConfig } from "./site-config";
import { siteSettings } from "./site-settings";

export type ContactPayload = {
  nom: string;
  telephone: string;
  email: string;
  adresse: string;
  message: string;
};

function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // 465 = SSL implicite, 587 = STARTTLS
    auth: { user, pass },
  });
}

const fromAddress =
  process.env.CONTACT_FROM_EMAIL || process.env.SMTP_USER || siteConfig.email;
const toAddress = process.env.CONTACT_TO_EMAIL || siteConfig.email;

export async function sendContactNotification(payload: ContactPayload) {
  const transporter = getTransport();
  if (!transporter) {
    throw new Error(
      "Configuration SMTP manquante : renseignez SMTP_HOST, SMTP_USER et SMTP_PASS dans .env.local (voir README.md) pour activer l'envoi d'e-mails."
    );
  }

  await transporter.sendMail({
    from: `"${siteConfig.name}" <${fromAddress}>`,
    to: toAddress,
    replyTo: payload.email,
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

function formatDateFr(isoDate: string) {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

export async function sendContactAutoReply(payload: ContactPayload) {
  const settings = siteSettings.autoReply;
  if (!settings.enabled) return;

  const transporter = getTransport();
  if (!transporter) return;

  // Mode absence (vacances…) : le message d'absence remplace le message standard.
  const absence = settings.absence;
  const rawBody = absence.enabled ? absence.message : settings.body;
  const returnDate = absence.returnDate ? formatDateFr(absence.returnDate) : "";

  const subject = settings.subject
    .replace(/\{nom\}/g, payload.nom)
    .replace(/\{dateRetour\}/g, returnDate);
  const text = rawBody
    .replace(/\{nom\}/g, escapeHtml(payload.nom))
    .replace(/\{dateRetour\}/g, returnDate);

  await transporter.sendMail({
    from: `"${siteConfig.name}" <${fromAddress}>`,
    to: payload.email,
    subject,
    html: `<p>${text.replace(/\n/g, "<br />")}</p>`,
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
