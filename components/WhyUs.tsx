import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

const features = [
  {
    title: "Matériel robuste",
    description:
      "Nous sélectionnons des matériaux résistants aux intempéries et à l'usage, adaptés à chaque terrain.",
    icon: <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4z" />,
  },
  {
    title: "Pose soignée",
    description:
      "Chaque chantier est réalisé avec précision, du scellement des poteaux à la finition des portails.",
    icon: <path d="M4 20l6-6M14 4l6 6-8 8-6-6z" />,
  },
  {
    title: "Devis rapide",
    description: "Décrivez-nous votre projet et recevez une estimation claire, sans engagement.",
    icon: <path d="M12 8v4l3 3M12 3a9 9 0 100 18 9 9 0 000-18z" />,
  },
];

export default function WhyUs() {
  return (
    <section id="pourquoi" className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-14 md:grid-cols-2 md:items-center">
          <RevealOnScroll>
            <Photo
              src="/images/equipe.jpg"
              alt="Équipe BCB Clôture devant une clôture aluminium terminée"
              aspect="aspect-[4/3]"
              className="rounded-[28px]"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </RevealOnScroll>

          <RevealOnScroll delay={100}>
            <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">
              Pourquoi nous
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-[38px]">
              Une entreprise locale, des clôtures qui durent
            </h2>
            <p className="mt-4 max-w-md text-muted">
              Basés dans l&apos;Hérault, nous posons des clôtures et portails pensés pour tenir
              dans la durée, avec un vrai suivi de chantier du premier appel à la finition.
            </p>
          </RevealOnScroll>
        </div>

        <div className="mt-16 grid gap-10 border-t border-ink/10 pt-14 md:grid-cols-3">
          {features.map((feature, i) => (
            <RevealOnScroll key={feature.title} delay={i * 120}>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-soft">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-orange"
                >
                  {feature.icon}
                </svg>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink">{feature.title}</h3>
              <p className="mt-2 text-[15px] text-muted">{feature.description}</p>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
