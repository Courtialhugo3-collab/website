import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const sections = [
  {
    href: "/admin/email",
    title: "E-mail de confirmation",
    description:
      "Activer ou désactiver l'auto-réponse, modifier le sujet et le message, mode absence (vacances) avec date de retour.",
  },
  {
    href: "/admin/categories",
    title: "Catégories de clôtures",
    description:
      "Modifier le titre, le badge et l'image des cartes, les réordonner, en ajouter ou en supprimer.",
  },
  {
    href: "/admin/avis",
    title: "Avis clients",
    description:
      "Gérer les témoignages : citation, auteur, rôle, photo, ordre d'affichage.",
  },
  {
    href: "/admin/images",
    title: "Images du site",
    description:
      "Logo, grande photo d'accueil, photo de pose, équipe et images des conseils.",
  },
];

export default async function AdminHomePage() {
  // Garde anti-fuite : sans session, ne rien sérialiser dans le payload RSC.
  if (!(await isAdminAuthenticated())) return null;

  return (
    <div>
      <h2 className="font-display text-2xl font-bold">Que veux-tu modifier ?</h2>
      <p className="mt-1 text-sm text-muted">
        Chaque changement est en ligne environ une minute après enregistrement.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group rounded-xl border border-clay bg-white p-5 shadow-sm transition hover:border-orange hover:shadow-md"
          >
            <h3 className="font-display text-lg font-bold text-ink group-hover:text-orange">
              {section.title}
            </h3>
            <p className="mt-2 text-sm text-muted">{section.description}</p>
            <span className="mt-3 inline-block text-sm font-semibold text-orange">
              Ouvrir →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
