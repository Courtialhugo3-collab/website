import fs from "node:fs";
import path from "node:path";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import TrustStats from "@/components/TrustStats";
import ProcessSteps from "@/components/ProcessSteps";
import ServicesGrid from "@/components/ServicesGrid";
import WhyUs from "@/components/WhyUs";
import Testimonials from "@/components/Testimonials";
import TipsTeaser from "@/components/TipsTeaser";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function HomePage() {
  // Logo personnalisé : si public/images/logo.png existe (uploadé via /admin),
  // l'en-tête affiche l'image à la place du texte « BCB Clôture ».
  // Vérifié au build : cette page est statique, le résultat est figé dans le HTML
  // jusqu'au prochain redéploiement (chaque modif via /admin en déclenche un).
  const hasCustomLogo = fs.existsSync(
    path.join(process.cwd(), "public/images/logo.png")
  );

  return (
    <>
      <Header hasCustomLogo={hasCustomLogo} />
      <main>
        <Hero />
        <TrustStats />
        <ProcessSteps />
        <ServicesGrid />
        <WhyUs />
        <Testimonials />
        <TipsTeaser />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
