import { Heart, Sparkles, Brain, Activity } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import AboutClinic from "@/components/AboutClinic";
import OptimalAgingSection from "@/components/OptimalAgingSection";
import CertificatesSection from "@/components/CertificatesSection";
import TreatmentMenu from "@/components/TreatmentMenu";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <AboutClinic />

      {/* Vision Statement */}
      <section className="py-16 bg-muted/30" dir="rtl">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="text-lg md:text-xl text-foreground leading-relaxed">
            החזון שלי הוא להוביל אתכם בשביל החיים שיהפוך את תהליך ההתבגרות והריפוי למסע של צמיחה, מתוך הבנה שכל שלב בחיים הוא הזדמנות להתחדשות.
          </p>
        </div>
      </section>

      <OptimalAgingSection />
      <CertificatesSection />
      <TreatmentMenu />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
