import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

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

const certificates = [
  { src: cert1, title: "תעודת סיום לימודים" },
  { src: cert2, title: "Laser Coaching - Drive Institute" },
  { src: cert3, title: "הסמכה בנומרולוגיה קבלית" },
  { src: cert4, title: "טכניקת הבוז'ה" },
  { src: cert5, title: "ThetaHealing® Basic DNA" },
  { src: cert6, title: "Face Master - Faceclub" },
  { src: cert7, title: "Sound Healing Therapy" },
  { src: cert8, title: "הסמכה באסתטיקה רפואית" },
  { src: cert9, title: "רישיון אחות מוסמכת" },
  { src: cert10, title: "רישיון מקצועי" },
];

const CertificatesSection = () => {
  const [selectedCert, setSelectedCert] = useState<string | null>(null);

  return (
    <section id="certificates" className="py-20 bg-accent/30" dir="rtl">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <Award className="w-6 h-6 text-primary" />
            <span className="text-primary font-medium tracking-wide text-sm uppercase">
              הסמכות ותעודות
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground">
            השכלה והכשרה מקצועית
          </h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
            שלושה עשורים של למידה מתמדת, הכשרות מתקדמות והסמכות בינלאומיות
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {certificates.map((cert, i) => (
            <motion.div
              key={i}
              className="group cursor-pointer rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-lg transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              onClick={() => setSelectedCert(cert.src)}
            >
              <div className="aspect-[3/4] overflow-hidden">
                <img
                  src={cert.src}
                  alt={cert.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-2 text-center">
                <p className="text-xs text-muted-foreground font-medium truncate">
                  {cert.title}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
        <DialogContent className="max-w-3xl p-2 bg-card">
          {selectedCert && (
            <img
              src={selectedCert}
              alt="תעודה מקצועית"
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default CertificatesSection;
