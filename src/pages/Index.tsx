import HeroSection from "@/components/HeroSection";
import AboutClinic from "@/components/AboutClinic";
import CertificatesSection from "@/components/CertificatesSection";
import TreatmentMenu from "@/components/TreatmentMenu";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import FloatingDragonfly from "@/components/FloatingDragonfly";

const Index = () => {
  return (
    <div className="relative min-h-screen bg-background overflow-hidden">
      {/* Floating dragonflies throughout the page */}
      <div className="absolute top-[120vh] left-8 z-10">
        <FloatingDragonfly className="relative" size="md" opacity={0.2} delay={1} rotate={-15} floatDuration={10} />
        <svg viewBox="0 0 200 100" className="w-48 md:w-72 mx-auto -mt-4" dir="rtl">
          <defs>
            <path id="curve" d="M 20,10 Q 100,80 180,10" fill="none" />
          </defs>
          <text className="fill-primary text-[11px] font-heebo font-semibold" opacity="0.6">
            <textPath href="#curve" startOffset="50%" textAnchor="middle">
              אביבית פדלון – רפואה אינטגרטיבית
            </textPath>
          </text>
        </svg>
      </div>
      <FloatingDragonfly className="top-[200vh] right-12" size="sm" opacity={0.2} delay={2} rotate={30} floatDuration={12} />
      <FloatingDragonfly className="top-[300vh] left-16" size="lg" opacity={0.18} delay={0.5} rotate={-20} floatDuration={9} />
      <FloatingDragonfly className="top-[400vh] right-20" size="md" opacity={0.2} delay={1.5} rotate={15} floatDuration={11} />
      <FloatingDragonfly className="top-[500vh] left-4" size="sm" opacity={0.18} delay={3} rotate={-10} floatDuration={13} />
      <FloatingDragonfly className="top-[600vh] right-8" size="lg" opacity={0.2} delay={0.8} rotate={10} floatDuration={10} />
      <FloatingDragonfly className="top-[700vh] left-12" size="md" opacity={0.18} delay={2} rotate={-25} floatDuration={11} />
      <FloatingDragonfly className="top-[800vh] right-16" size="sm" opacity={0.2} delay={1.2} rotate={20} floatDuration={9} />

      <HeroSection />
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
