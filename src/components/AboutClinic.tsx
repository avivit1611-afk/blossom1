import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const AboutClinic = () => {
  return (
    <section id="about-clinic" className="py-20 md:py-28 bg-card" dir="rtl">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gold-light mb-6">
            <Sparkles className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground mb-6">
            הקליניקה שלי
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-6">
            בעסק שלי, <strong className="text-foreground">״אביבית פדלון – רפואה אינטגרטיבית״</strong>, 
            אני מחברת בין הידע הרפואי המעמיק שלי לבין עולמות הריפוי המשלימים 
            והאימון האישי (Laser & Masterpiece Coaching).
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            החזון שלי הוא להפוך את תהליך ההתבגרות והריפוי למסע של צמיחה, 
            מתוך הבנה ש<strong className="text-foreground">כל שלב בחיים הוא הזדמנות להתחדשות</strong>.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutClinic;
