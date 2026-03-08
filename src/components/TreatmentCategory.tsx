import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface Treatment {
  name: string;
  description: string;
}

interface TreatmentCategoryProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  treatments: Treatment[];
  index: number;
  accent?: "gold" | "sage";
}

const TreatmentCategory = ({ title, subtitle, icon, treatments, index, accent = "gold" }: TreatmentCategoryProps) => {
  const isEven = index % 2 === 0;
  const accentBg = accent === "gold" ? "bg-gold-light" : "bg-sage-light";
  const accentBorder = accent === "gold" ? "border-gold/30" : "border-sage/30";

  return (
    <motion.div
      className={`py-16 md:py-24 ${isEven ? "" : "bg-card"}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6 }}
    >
      <div className="max-w-6xl mx-auto px-6" dir="rtl">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${accentBg} mb-4`}>
            {icon}
          </div>
          <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground mb-2">{title}</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">{subtitle}</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {treatments.map((treatment, i) => (
            <motion.div
              key={treatment.name}
              className={`p-6 rounded-xl border ${accentBorder} bg-background hover:shadow-lg transition-shadow duration-300`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <h3 className="text-lg font-semibold text-foreground mb-2">{treatment.name}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">{treatment.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default TreatmentCategory;
