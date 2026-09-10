import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

const steps = [
  {
    title: "Diagnostic",
    description:
      "Nous nous déplaçons chez vous pour étudier le terrain, prendre les mesures et comprendre vos besoins.",
  },
  {
    title: "Devis",
    description:
      "Vous recevez une estimation claire et détaillée, avec des matériaux adaptés à votre projet, sans surprise.",
  },
  {
    title: "Pose",
    description:
      "Nos équipes installent votre clôture ou portail avec soin, dans le respect des délais convenus.",
  },
];

export default function ProcessSteps() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto grid max-w-6xl gap-16 px-6 md:grid-cols-2 md:items-center">
        <RevealOnScroll>
          <Photo
            src="/images/process.jpg"
            alt="Installation d'un poteau de clôture scellé dans le béton"
            aspect="aspect-[4/5]"
            className="rounded-[28px]"
            sizes="(min-width: 768px) 45vw, 100vw"
          />
        </RevealOnScroll>

        <div>
          <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">
            Comment ça marche
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-[38px]">
            Un process simple, sans stress
          </h2>
          <p className="mt-4 max-w-md text-muted">
            Trois étapes claires — diagnostic, devis, pose — pensées pour que votre projet de
            clôture avance vite et sans mauvaise surprise.
          </p>

          <ol className="mt-10 space-y-8">
            {steps.map((step, i) => (
              <RevealOnScroll key={step.title} delay={i * 120}>
                <div className="flex gap-5">
                  <span className="spec-tag shrink-0 pt-1 text-sm font-semibold text-orange">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
                    <p className="mt-1 text-[15px] text-muted">{step.description}</p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </ol>

          <a
            href="#contact"
            className="mt-10 inline-block rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-orange"
          >
            Demander un devis
          </a>
        </div>
      </div>
    </section>
  );
}
