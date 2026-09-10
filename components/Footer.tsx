import { siteConfig } from "@/lib/site-config";

const columns = [
  {
    title: "À propos",
    links: [
      { label: "Notre savoir-faire", href: "#pourquoi" },
      { label: "Nos réalisations", href: "#services" },
      { label: "Avis clients", href: "#avis" },
    ],
  },
  {
    title: "Nos clôtures",
    links: [
      { label: "Grillage rigide", href: "#services" },
      { label: "Portail aluminium", href: "#services" },
      { label: "Clôture PVC", href: "#services" },
      { label: "Clôture barreaudée", href: "#services" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: siteConfig.phoneDisplay, href: `tel:${siteConfig.phone}` },
      { label: siteConfig.email, href: `mailto:${siteConfig.email}` },
      { label: "Demander un devis", href: "#contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white/60">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold text-white">
              BCB <span className="text-orange">Clôture</span>
            </p>
            <p className="mt-3 max-w-xs text-sm text-white/60">
              {siteConfig.tagline}, zone d&apos;intervention : {siteConfig.areaServed} ou sur
              demande.
            </p>
            <div className="mt-4 flex gap-3">
              {/* TODO: liens réseaux sociaux réels — voir README */}
              <a
                href={siteConfig.social.facebook}
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-orange hover:text-orange"
              >
                f
              </a>
              <a
                href={siteConfig.social.instagram}
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-orange hover:text-orange"
              >
                ig
              </a>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="spec-tag text-xs uppercase tracking-[0.1em] text-white">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-white/60 transition-colors hover:text-orange">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <p className="select-none font-display text-[15vw] font-extrabold leading-none tracking-tight text-white/10 md:text-[8vw]">
            BCB CLÔTURE
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-white/40 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {siteConfig.name}. Tous droits réservés.</span>
          <span>{siteConfig.domain}</span>
        </div>
      </div>
    </footer>
  );
}
