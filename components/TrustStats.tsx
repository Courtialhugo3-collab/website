import RevealOnScroll from "@/components/ui/RevealOnScroll";

// TODO: remplacer par les vrais chiffres de l'entreprise avant mise en ligne.
const stats = [
  { value: "10+", label: "Années d'expérience" },
  { value: "300+", label: "Clôtures posées" },
  { value: "98%", label: "Clients satisfaits" },
];

export default function TrustStats() {
  return (
    <section className="bg-paper pb-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {stats.map((stat, i) => (
            <RevealOnScroll key={stat.label} delay={i * 100} className="px-8 py-6 text-center sm:text-left">
              <p className="spec-tag text-3xl font-semibold text-ink">{stat.value}</p>
              <p className="mt-1 text-sm text-muted">{stat.label}</p>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
