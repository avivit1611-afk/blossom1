import HeroSection from "@/components/HeroSection";
import AboutClinic from "@/components/AboutClinic";
import MonthlyPromoSection from "@/components/MonthlyPromoSection";
import CertificatesSection from "@/components/CertificatesSection";
import TreatmentMenu from "@/components/TreatmentMenu";
import TestimonialsSection from "@/components/TestimonialsSection";
import ClientPortalSection from "@/components/ClientPortalSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import SlideshowBanner from "@/components/SlideshowBanner";
import FloatingDragonfly from "@/components/FloatingDragonfly";
import FloatingContactButton from "@/components/FloatingContactButton";

const Index = () => {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      {/* Floating dragonflies throughout the page */}
      <FloatingDragonfly className="top-[120vh] left-8" size="md" opacity={0.2} delay={1} rotate={-15} floatDuration={10} />
      <FloatingDragonfly className="top-[200vh] right-12" size="sm" opacity={0.2} delay={2} rotate={30} floatDuration={12} />
      <FloatingDragonfly className="top-[300vh] left-16" size="lg" opacity={0.18} delay={0.5} rotate={-20} floatDuration={9} />
      <FloatingDragonfly className="top-[400vh] right-20" size="md" opacity={0.2} delay={1.5} rotate={15} floatDuration={11} />
      <FloatingDragonfly className="top-[500vh] left-4" size="sm" opacity={0.18} delay={3} rotate={-10} floatDuration={13} />
      <FloatingDragonfly className="top-[600vh] right-8" size="lg" opacity={0.2} delay={0.8} rotate={10} floatDuration={10} />
      <FloatingDragonfly className="top-[700vh] left-12" size="md" opacity={0.18} delay={2} rotate={-25} floatDuration={11} />
      <FloatingDragonfly className="top-[800vh] right-16" size="sm" opacity={0.2} delay={1.2} rotate={20} floatDuration={9} />

      <HeroSection />
      <AboutClinic />
      <MonthlyPromoSection />
      <TreatmentMenu />
      <CertificatesSection />
      <TestimonialsSection />
      <ClientPortalSection />
      <ContactSection />
      <SlideshowBanner />
      <Footer />
      <FloatingContactButton />
    </div>
  );
};

export default Index;
