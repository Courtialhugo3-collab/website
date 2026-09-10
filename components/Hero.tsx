import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

export default function Hero() {
  return (
    <section id="accueil" className="bg-paper pb-20 pt-16 md:pt-20">
      <div className="mx-auto grid max-w-6xl gap-14 px-6 md:grid-cols-[0.95fr_1.05fr] md:items-center">
        <RevealOnScroll>
          <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">
            Hérault · Pose &amp; rénovation
          </p>
          <h1 className="mt-4 font-display text-[42px] font-bold leading-[1.08] text-ink md:text-[56px]">
            Vos clôtures,
            <br />
            posées <span className="text-orange">pour durer.</span>
          </h1>
          <div className="boundary-line mt-6 w-24 text-orange" aria-hidden="true" />
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-muted">
            BCB Clôture installe et rénove clôtures, grillages et portails autour de chez vous,
            avec des matériaux solides et une pose soignée, du premier rendez-vous à la finition.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#contact"
              className="rounded-full bg-orange px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange-dark"
            >
              Demander un devis gratuit
            </a>
            <a
              href="#services"
              className="rounded-full border-2 border-ink/15 px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink/40"
            >
              Voir nos réalisations
            </a>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={150} className="relative">
          <Photo
            src="/images/hero.jpg"
            alt="Portail aluminium anthracite posé par BCB Clôture, entrée de propriété dans l'Hérault"
            aspect="aspect-[5/4]"
            className="rounded-[28px]"
            priority
            sizes="(min-width: 768px) 55vw, 100vw"
          />
          <div className="absolute -bottom-6 -left-6 hidden w-60 rounded-2xl bg-white p-4 shadow-lg shadow-ink/5 sm:block">
            <p className="spec-tag text-[11px] uppercase text-orange">Devis · 48H</p>
            <p className="mt-1 text-sm font-medium text-ink">
              Estimation gratuite, sans engagement.
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
