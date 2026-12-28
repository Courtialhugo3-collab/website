"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";

const links = [
  { href: "#accueil", label: "Accueil" },
  { href: "#services", label: "Nos clôtures" },
  { href: "#pourquoi", label: "Pourquoi nous" },
  { href: "#avis", label: "Avis clients" },
];

export default function Header({
  hasCustomLogo = false,
}: {
  hasCustomLogo?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
        <a href="#accueil" className="flex items-center gap-2">
          {hasCustomLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/images/logo.png"
              alt="BCB Clôture"
              className="h-10 w-auto"
            />
          ) : (
            <>
              <span className="h-2.5 w-2.5 rounded-full bg-orange" aria-hidden="true" />
              <span className="font-display text-lg font-bold tracking-tight text-ink">
                BCB Clôture
              </span>
            </>
          )}
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="border-b-2 border-transparent py-2 text-[15px] font-medium text-muted transition-colors hover:border-orange hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            className="rounded-full bg-orange px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
          >
            Demander un devis
          </a>
        </nav>

        <button
          type="button"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="text-2xl text-ink md:hidden"
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-ink/10 bg-paper px-6 pb-4 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="border-b border-ink/10 py-3 text-muted"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="mt-3 rounded-full bg-orange px-6 py-2.5 text-center text-sm font-semibold text-white"
          >
            Demander un devis
          </a>
          <a href={`tel:${siteConfig.phone}`} className="mt-2 py-2 text-center text-sm text-muted">
            {siteConfig.phoneDisplay}
          </a>
        </nav>
      )}
    </header>
  );
}
