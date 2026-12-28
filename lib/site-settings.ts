import rawSettings from "@/content/site-settings.json";

export type SiteSettings = {
  autoReply: {
    /** Active/désactive l'e-mail de confirmation envoyé au client. */
    enabled: boolean;
    /** Sujet de l'e-mail. Placeholders : {nom}, {dateRetour}. */
    subject: string;
    /** Corps du message (texte brut, \n = saut de ligne). Placeholders : {nom}, {dateRetour}. */
    body: string;
    absence: {
      /** Mode absence : remplace le message standard par celui-ci. */
      enabled: boolean;
      /** Message envoyé en mode absence. Placeholders : {nom}, {dateRetour}. */
      message: string;
      /** Date de retour au format AAAA-MM-JJ, ou "" si non définie. */
      returnDate: string;
    };
  };
};

/** Chemin du fichier de réglages dans le repo (commité depuis /admin). */
export const SETTINGS_FILE_PATH = "content/site-settings.json";

/**
 * Réglages courants, lus depuis le fichier commité dans le repo.
 * Toute modification via /admin déclenche un commit + redéploiement Vercel,
 * donc une nouvelle version de ce fichier est servie après ~1 minute.
 */
export const siteSettings: SiteSettings = rawSettings;
