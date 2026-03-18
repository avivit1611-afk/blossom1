import { motion, AnimatePresence } from "framer-motion";
import { Award, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import FloatingDragonfly from "@/components/FloatingDragonfly";

import cert1 from "@/assets/certificates/cert-1.jpg";
import cert2 from "@/assets/certificates/cert-2.jpg";
import cert3 from "@/assets/certificates/cert-3.jpg";
import cert4 from "@/assets/certificates/cert-4.jpg";
import cert5 from "@/assets/certificates/cert-5.jpg";
import cert6 from "@/assets/certificates/cert-6.jpg";
import cert7 from "@/assets/certificates/cert-7.jpg";
import cert8 from "@/assets/certificates/cert-8.jpg";
import cert9 from "@/assets/certificates/cert-9.jpg";
import cert10 from "@/assets/certificates/cert-10.jpg";
import cert11 from "@/assets/certificates/cert-11.jpg";
import cert12 from "@/assets/certificates/cert-12.jpg";
import cert13 from "@/assets/certificates/cert-13.jpg";
import cert14 from "@/assets/certificates/cert-14.jpg";
import cert15 from "@/assets/certificates/cert-15.jpg";
import cert16 from "@/assets/certificates/cert-16.jpg";
import cert17 from "@/assets/certificates/cert-17.jpg";
import cert18 from "@/assets/certificates/cert-18.jpg";
import cert19 from "@/assets/certificates/cert-19.png";

const certificates: { src: string; title: string; redactId?: { top: string; left: string; width: string; height: string } }[] = [
  { src: cert9, title: "תעודת רישום - אחות מומחית לגריאטריה" },
  { src: cert17, title: "תואר שני MSN בסיעוד - המרכז האקדמי לב" },
  { src: cert18, title: "תואר ראשון B.A. במינהל מערכות בריאות - אוניברסיטת אריאל" },
  { src: cert1, title: "התמחות באימון ובניהול לייזר בשיטת דרייב" },
  { src: cert2, title: "Laser Coaching and Management of Drive Method" },
  { src: cert3, title: 'מאמנת מוסמכת בשיטת "מאסטר-פיס"' },
  { src: cert4, title: "עיסוי לימפטי בשיטת בוייה - The Boja Technique" },
  { src: cert5, title: "ThetaHealing® Basic DNA Certification" },
  { src: cert6, title: "Face Master - Faceclub Diploma" },
  { src: cert7, title: "Sound Healing Therapy - Waves of Healing" },
  { src: cert8, title: 'שיחת הצלול - ריפוי טבעי, צליל ונשימה' },
  { src: cert10, title: "תעודת רישום - אחות מוסמכת בסיעוד" },
  { src: cert11, title: "סיום קורס רוקחות טבעית - קוסמטיקה טבעית מעשית" },
  { src: cert12, title: "תעודת הוקרה והערכה - משרד הבריאות מנהל האחיות" },
  { src: cert13, title: "AromaTouch Technique Online Course - doTERRA" },
  { src: cert14, title: "AromaTouch Technique® Certification - doTERRA" },
  { src: cert15, title: "Certificate - Japanese Head Spa", redactId: { top: "52.5%", left: "30%", width: "35%", height: "4.5%" } },
  { src: cert16, title: "תעודת סיום קורס - עיסוי קצוות הוליסטי" },
  { src: cert19, title: "Cosmetic Acupuncture Diploma - Beauty Business School LFA" },
];

const CertificatesSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState<{ src: string; redactId?: { top: string; left: string; width: string; height: string } } | null>(null);

  return (
    <section id="certificates" className="relative py-14 bg-accent/30" dir="rtl">
      <FloatingDragonfly className="bottom-10 left-1/2 -translate-x-1/2" size="md" opacity={0.15} delay={0.5} rotate={-10} floatDuration={10} />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="group inline-flex flex-col items-center gap-3 cursor-pointer"
          >
            <div className="inline-flex items-center gap-2">
              <Award className="w-6 h-6 text-primary" />
              <span className="text-primary font-medium tracking-wide text-sm uppercase">
                הסמכות ותעודות
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground">
              השכלה והכשרה מקצועית
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              שלושה עשורים של למידה מתמדת, הכשרות מתקדמות והסמכות בינלאומיות
            </p>
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="mt-2 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors"
            >
              <ChevronDown className="w-5 h-5 text-primary" />
            </motion.div>
          </button>
        </motion.div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 pt-10">
                {certificates.map((cert, i) => (
                  <motion.div
                    key={i}
                    className="group cursor-pointer rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-shadow"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    onClick={() => setSelectedCert({ src: cert.src, redactId: cert.redactId })}
                  >
                    <div className="aspect-[3/4] overflow-hidden bg-muted/30 relative">
                      <img
                        src={cert.src}
                        alt={cert.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      {cert.redactId && (
                        <div
                          className="absolute bg-black"
                          style={{
                            top: cert.redactId.top,
                            left: cert.redactId.left,
                            width: cert.redactId.width,
                            height: cert.redactId.height,
                          }}
                        />
                      )}
                    </div>
                    <div className="p-2 text-center">
                      <p className="text-xs text-muted-foreground font-medium truncate">
                        {cert.title}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
        <DialogContent className="max-w-3xl p-2 bg-card">
          {selectedCert && (
            <div className="relative">
              <img
                src={selectedCert.src}
                alt="תעודה מקצועית"
                className="w-full h-auto rounded-lg"
              />
              {selectedCert.redactId && (
                <div
                  className="absolute bg-black"
                  style={{
                    top: selectedCert.redactId.top,
                    left: selectedCert.redactId.left,
                    width: selectedCert.redactId.width,
                    height: selectedCert.redactId.height,
                  }}
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CertificatesSection;
