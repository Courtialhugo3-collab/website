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
  return (
    <>
      <Header />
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
