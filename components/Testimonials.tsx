"use client";

import { useState } from "react";
import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

// TODO: remplacer par de vrais avis clients avant mise en ligne.
const testimonials = [
  {
    quote:
      "Devis clair, aucune mauvaise surprise, et une clôture qui tient parfaitement le vent depuis l'installation.",
    author: "Mme Fabre",
    role: "Particulière, Hérault",
    photo: "/images/temoignage.jpg",
  },
  {
    quote:
      "Équipe ponctuelle et sérieuse. Le portail a été posé rapidement et le résultat est impeccable.",
    author: "M. Dubois",
    role: "Particulier, Hérault",
    initials: "MD",
  },
  {
    quote:
      "Prestation professionnelle du premier contact à la finition. Je recommande sans hésiter.",
    author: "Domaine viticole local",
    role: "Client professionnel",
    initials: "DV",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  const goTo = (dir: 1 | -1) => {
    setIndex((prev) => (prev + dir + testimonials.length) % testimonials.length);
  };

  return (
    <section id="avis" className="bg-paper py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll className="mb-14 text-center">
          <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">Avis clients</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-[38px]">
            Ce que disent nos clients
          </h2>
        </RevealOnScroll>

        <div className="mx-auto grid max-w-3xl items-center gap-10 rounded-[28px] bg-white p-8 shadow-sm shadow-ink/5 sm:grid-cols-[150px_1fr] sm:p-10">
          {current.photo ? (
            <Photo
              src={current.photo}
              alt={`${current.author}, client BCB Clôture`}
              aspect="aspect-square"
              className="rounded-full"
              sizes="150px"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center rounded-full bg-orange-soft">
              <span className="font-display text-2xl font-bold text-orange">
                {current.initials}
              </span>
            </div>
          )}

          <div>
            <svg viewBox="0 0 32 24" className="mb-3 h-6 w-8 text-orange" fill="currentColor">
              <path d="M0 24V13.6C0 6.1 4.8 1.1 12 0v5.4c-3.7.9-5.5 3.3-5.5 6.5H12V24H0zM20 24V13.6C20 6.1 24.8 1.1 32 0v5.4c-3.7.9-5.5 3.3-5.5 6.5H32V24H20z" />
            </svg>
            <p className="text-lg text-ink">&ldquo;{current.quote}&rdquo;</p>
            <p className="mt-4 font-display text-base font-bold text-ink">{current.author}</p>
            <p className="text-sm text-muted">{current.role}</p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                aria-label="Avis précédent"
                onClick={() => goTo(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-orange hover:text-orange"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Avis suivant"
                onClick={() => goTo(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-orange text-white transition-colors hover:bg-orange-dark"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
