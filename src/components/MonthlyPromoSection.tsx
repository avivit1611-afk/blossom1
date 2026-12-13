import { motion } from "framer-motion";
import { Gift, Sparkles, MessageCircle, ArrowDown } from "lucide-react";

const PROMO_WHATSAPP_URL = `https://wa.me/972527295559?text=${encodeURIComponent(
  "שלום אביבית, אשמח לממש את מבצע החודש לינואר — 100 ₪ מתנה לטיפול זוגי"
)}`;

export const TopPromoBanner = () => {
  return (
    <div
      dir="rtl"
      className="relative z-30 bg-gradient-to-l from-primary via-primary to-secondary text-primary-foreground border-b-2 border-gold/50 shadow-md"
    >
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
        <span className="inline-flex items-center gap-1.5 bg-gold-light text-primary px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold shadow-sm">
          <Gift className="w-4 h-4 shrink-0" />
          מבצע החודש · ינואר
        </span>

        <p className="text-sm sm:text-base font-bold tracking-tight">
          100 ₪ מתנה לטיפול זוגי לכבוד תחילת השנה בחודש ינואר
        </p>

        <a
          href="#monthly-offer"
          className="inline-flex items-center gap-1.5 bg-primary-foreground/15 hover:bg-primary-foreground/25 border border-primary-foreground/35 text-primary-foreground px-4 py-1 rounded-full text-xs sm:text-sm font-semibold transition-colors"
        >
          <span>לפרטים ולמימוש</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};

const MonthlyPromoSection = () => {
  return (
    <section
      id="monthly-offer"
      dir="rtl"
      className="py-10 md:py-14 bg-gradient-to-b from-card via-background to-background"
    >
      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border-2 border-secondary/40 bg-gradient-to-br from-gold-light/90 via-accent/60 to-sage-light/70 p-7 sm:p-10 shadow-xl text-center"
        >
          {/* Decorative soft glow */}
          <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-gold/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-primary/10 blur-2xl" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm sm:text-base font-bold shadow-md mb-5">
              <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>מבצע החודש</span>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-gold-light" />
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heebo font-extrabold text-primary mb-3 leading-tight">
              100 ₪ מתנה לטיפול זוגי
            </h2>

            <p className="text-lg sm:text-xl font-bold text-secondary mb-3">
              לכבוד תחילת השנה — במהלך חודש ינואר
            </p>

            <p className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-7">
              פתחו את השנה החדשה ברוגע, פינוק וחיבור משותף במרחב אינטימי ושקט.
              ההטבה תקפה לכלל הטיפולים הזוגיים בקליניקה במהלך חודש ינואר.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <motion.a
                href={PROMO_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2.5 bg-primary text-primary-foreground border-2 border-secondary/50 px-8 py-4 rounded-full text-base sm:text-lg font-bold shadow-lg hover:bg-primary/90 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>למימוש המתנה בוואטסאפ</span>
              </motion.a>

              <motion.a
                href="#treatments"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 bg-background/80 text-primary border-2 border-primary/25 px-6 py-4 rounded-full text-base font-semibold hover:bg-background transition-colors shadow-sm"
              >
                <span>לצפייה בתפריט הטיפולים</span>
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default MonthlyPromoSection;
