export type ImageSlot = {
  /** Chemin du fichier dans le repo Git (ce qui sera commité). */
  path: string;
  /** URL publique servie par le site. */
  publicUrl: string;
  label: string;
  ratio: string;
  section: string;
  /**
   * Si true, l'absence d'image est normale (le site affiche un texte de
   * remplacement) et la suppression depuis /admin est autorisée.
   */
  optional?: boolean;
  /** Types MIME acceptés à l'upload (défaut : ["image/jpeg"]). */
  acceptedTypes?: string[];
};

/**
 * Emplacements d'images remplaçables depuis /admin.
 * Toute modification de cette liste doit garder `path` dans public/images/.
 */
export const imageSlots: ImageSlot[] = [
  {
    path: "public/images/logo.png",
    publicUrl: "/images/logo.png",
    label: "Logo — remplace le texte « BCB Clôture » dans l'en-tête",
    ratio: "libre, fond transparent conseillé",
    section: "Logo",
    optional: true,
    acceptedTypes: ["image/png"],
  },
  {
    path: "public/images/hero.jpg",
    publicUrl: "/images/hero.jpg",
    label: "Grande photo d'accueil",
    ratio: "5:4",
    section: "Hero",
  },
  {
    path: "public/images/process.jpg",
    publicUrl: "/images/process.jpg",
    label: "Photo de pose de clôture",
    ratio: "4:5",
    section: "Process",
  },
  {
    path: "public/images/equipe.jpg",
    publicUrl: "/images/equipe.jpg",
    label: "Équipe / chantier",
    ratio: "4:3",
    section: "Pourquoi nous",
  },
  {
    path: "public/images/services/grillage-rigide.jpg",
    publicUrl: "/images/services/grillage-rigide.jpg",
    label: "Service — Grillage rigide",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/services/portail-aluminium.jpg",
    publicUrl: "/images/services/portail-aluminium.jpg",
    label: "Service — Portail aluminium",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/services/grillage-souple.jpg",
    publicUrl: "/images/services/grillage-souple.jpg",
    label: "Service — Grillage souple",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/services/occultant-brande.jpg",
    publicUrl: "/images/services/occultant-brande.jpg",
    label: "Service — Occultant brande",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/services/cloture-pvc.jpg",
    publicUrl: "/images/services/cloture-pvc.jpg",
    label: "Service — Clôture PVC",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/services/cloture-aluminium.jpg",
    publicUrl: "/images/services/cloture-aluminium.jpg",
    label: "Service — Clôture aluminium",
    ratio: "4:3",
    section: "Services",
  },
  {
    path: "public/images/temoignage.jpg",
    publicUrl: "/images/temoignage.jpg",
    label: "Photo client (témoignage)",
    ratio: "1:1",
    section: "Avis",
  },
  {
    path: "public/images/tips/choisir-cloture.jpg",
    publicUrl: "/images/tips/choisir-cloture.jpg",
    label: "Conseil — Choisir sa clôture",
    ratio: "16:10",
    section: "Conseils",
  },
  {
    path: "public/images/tips/preparer-terrain.jpg",
    publicUrl: "/images/tips/preparer-terrain.jpg",
    label: "Conseil — Préparer le terrain",
    ratio: "16:10",
    section: "Conseils",
  },
  {
    path: "public/images/tips/entretenir-cloture.jpg",
    publicUrl: "/images/tips/entretenir-cloture.jpg",
    label: "Conseil — Entretenir sa clôture",
    ratio: "16:10",
    section: "Conseils",
  },
];

export function getSlotByPath(path: string) {
  return imageSlots.find((slot) => slot.path === path);
}
