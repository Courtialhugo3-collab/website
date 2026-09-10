import Photo from "@/components/ui/Photo";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

const services = [
  { title: "Grillage rigide", spec: "H.180 · ACIER", src: "/images/services/grillage-rigide.jpg" },
  { title: "Portail aluminium", spec: "L.400 · ALU", src: "/images/services/portail-aluminium.jpg" },
  { title: "Grillage souple", spec: "H.150 · SOUPLE", src: "/images/services/grillage-souple.jpg" },
  { title: "Occultant / brande", spec: "H.180 · BRANDE", src: "/images/services/occultant-brande.jpg" },
  { title: "Clôture PVC", spec: "H.160 · PVC", src: "/images/services/cloture-pvc.jpg" },
  { title: "Clôture aluminium", spec: "H.170 · ALU", src: "/images/services/cloture-aluminium.jpg" },
];

export default function ServicesGrid() {
  return (
    <section id="services" className="bg-paper py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 max-w-xl">
          <p className="spec-tag text-xs uppercase tracking-[0.12em] text-orange">
            Nos réalisations
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-[38px]">
            Une clôture pour chaque terrain
          </h2>
          <p className="mt-3 text-muted">
            Un aperçu des types de clôtures que nous posons. Chaque projet est adapté au terrain
            et aux besoins du client.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <RevealOnScroll key={service.title} delay={(i % 3) * 100}>
              <div className="group overflow-hidden rounded-[20px] bg-white shadow-sm shadow-ink/5 transition-shadow hover:shadow-md">
                <div className="relative overflow-hidden">
                  <div className="transition-transform duration-500 group-hover:scale-105">
                    <Photo
                      src={service.src}
                      alt={`Clôture type ${service.title}`}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </div>
                  <span className="spec-tag absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] text-muted">
                    {service.spec}
                  </span>
                </div>
                <p className="px-4 py-3.5 font-display text-[15px] font-semibold text-ink">
                  {service.title}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
