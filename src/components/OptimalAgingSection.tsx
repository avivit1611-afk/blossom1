import { motion } from "framer-motion";
import { Clock, Leaf } from "lucide-react";

const OptimalAgingSection = () => {
  return (
    <section className="py-14 md:py-20 bg-background" dir="rtl">
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gold-light mb-6">
            <Clock className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground mb-4">
            הזדקנות מיטבית – Optimal Aging
          </h2>
          <p className="text-lg text-secondary font-semibold mb-8">
            מתוך ידיעה שגוף האדם מתחיל תהליך הזדקנות כבר בגיל 20
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-accent/40 rounded-2xl p-8 border border-border/30 text-center"
        >
          <Leaf className="w-7 h-7 text-secondary mx-auto mb-4" />
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            אני יודעת שהזדקנות מיטבית (Optimal Aging) היא לא עניין של גנטיקה בלבד –{" "}
            <strong className="text-foreground">היא בחירה מודעת</strong>.
            כחוקרת ומרצה בתחום הגריאטריה והלונגיבטי, אני מבינה שטיפול מניעתי
            ותמיכה בתאים הם המפתח לחיים מלאי חיוניות וזוהר בכל גיל. בקליניקה
            שלי, אני רותמת את הידע הרפואי המעמיק ביותר כדי{" "}
            <strong className="text-foreground">
              להאט את השעון הביולוגי שלך
            </strong>{" "}
            ולהחזיר לגוף ולנפש את האיזון שהם מבקשים.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default OptimalAgingSection;
