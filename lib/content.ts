import servicesData from "@/content/services.json";
import testimonialsData from "@/content/testimonials.json";

export type ServiceItem = {
  id: string;
  title: string;
  spec: string;
  /** Chemin public de l'image, ex. "/images/services/grillage-rigide.jpg". */
  image: string;
};

export type TestimonialItem = {
  id: string;
  quote: string;
  author: string;
  role: string;
  /** Chemin public de la photo, ou null pour afficher les initiales. */
  photo: string | null;
};

export const SERVICES_FILE = "content/services.json";
export const TESTIMONIALS_FILE = "content/testimonials.json";

/** Contenus courants, lus depuis les fichiers commités dans le repo. */
export const services: ServiceItem[] = servicesData;
export const testimonials: TestimonialItem[] = testimonialsData;

/** "Clôture PVC" → "cloture-pvc" (accents retirés, minuscules, tirets). */
export function slugify(text: string): string {
  const slug = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

/** Garantit l'unicité du slug en suffixant -2, -3… si besoin. */
export function uniqueSlug(base: string, existingIds: string[]): string {
  let slug = base;
  let i = 2;
  while (existingIds.includes(slug)) {
    slug = `${base}-${i}`;
    i++;
  }
  return slug;
}

/** "M. Dubois" → "MD", "Domaine viticole local" → "DV". */
export function initialsFrom(author: string): string {
  const words = author
    .replace(/\./g, "")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

/**
 * "/images/services/x.jpg" → "public/images/services/x.jpg" (chemin repo).
 * Defense-in-depth : les JSON de contenu peuvent être modifiés hors /admin
 * (commit direct sur GitHub) — on refuse tout chemin hors /images/ ou avec
 * traversée de répertoire avant de l'utiliser pour committer/supprimer.
 */
export function repoPath(publicPath: string): string {
  if (!publicPath.startsWith("/images/") || publicPath.includes("..")) {
    throw new Error(`Chemin d'image invalide refusé : ${publicPath}`);
  }
  return `public${publicPath}`;
}
