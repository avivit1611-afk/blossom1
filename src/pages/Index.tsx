import { Heart, Sparkles, Brain, Activity } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import OptimalAgingSection from "@/components/OptimalAgingSection";
import AboutClinic from "@/components/AboutClinic";
import CertificatesSection from "@/components/CertificatesSection";
import TreatmentMenu from "@/components/TreatmentMenu";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <OptimalAgingSection />
      <AboutClinic />
      <TreatmentMenu />
      <CertificatesSection />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
