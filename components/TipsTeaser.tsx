import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

const tips = [
  {
    title: "Bien choisir sa clôture",
    description:
      "PVC, aluminium, grillage rigide... chaque matériau a ses atouts selon votre terrain et votre budget.",
    src: "/images/tips/choisir-cloture.jpg",
    alt: "Échantillons de matériaux de clôture : aluminium, PVC, bois et grillage, présentés sur une table en bois clair",
  },
  {
    title: "Préparer son terrain",
    description:
      "Un terrain bien préparé avant la pose garantit une clôture stable et durable dans le temps.",
    src: "/images/tips/preparer-terrain.jpg",
    alt: "Terrain de jardin tracé au cordeau avec piquets avant l'installation d'une clôture",
  },
  {
    title: "Entretenir sa clôture",
    description:
      "Quelques gestes simples permettent de prolonger la durée de vie de votre clôture ou portail.",
    src: "/images/tips/entretenir-cloture.jpg",
    alt: "Nettoyage d'une lame de clôture aluminium avec un chiffon et un produit d'entretien doux",
  },
];

export default function TipsTeaser() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto max-w-6xl px-6">
        <RevealOnScroll className="mb-14 max-w-xl">
          <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">Conseils</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-[38px]">
            Repères avant de lancer votre projet
          </h2>
        </RevealOnScroll>

        <div className="grid gap-8 md:grid-cols-3">
          {tips.map((tip, i) => (
            <RevealOnScroll key={tip.title} delay={i * 120}>
              <div className="h-full overflow-hidden rounded-[20px] border border-ink/10 bg-paper">
                <Photo
                  src={tip.src}
                  alt={tip.alt}
                  aspect="aspect-[16/10]"
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
                <div className="p-6">
                  <h3 className="font-display text-lg font-bold text-ink">{tip.title}</h3>
                  <p className="mt-2 text-[15px] text-muted">{tip.description}</p>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
