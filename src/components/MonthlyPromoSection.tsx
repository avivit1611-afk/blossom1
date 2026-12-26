import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Gift, Sparkles, MessageCircle, ArrowLeft } from "lucide-react";

const PROMO_WHATSAPP_URL = `https://wa.me/972527295559?text=${encodeURIComponent(
  "שלום אביבית, אשמח לממש את מבצע החודש לינואר — 100 ₪ מתנה לטיפול זוגי"
)}`;

export const HeroPromoBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="relative w-full max-w-xl mx-auto lg:mx-0 mb-6"
      dir="rtl"
    >
      {/* Radiant golden glowing aura around the banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-2xl bg-gradient-to-l from-amber-400 via-yellow-200 to-amber-400 animate-promo-glow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[2px] rounded-2xl bg-gradient-to-l from-amber-300 via-yellow-100 to-amber-300 opacity-95"
      />

      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.99 }}>
        <Link
          to="/quote"
          className="relative block overflow-hidden rounded-2xl bg-gradient-to-l from-primary via-primary to-secondary text-primary-foreground px-5 py-4 shadow-[0_0_32px_rgba(245,198,84,0.65)] transition-shadow hover:shadow-[0_0_44px_rgba(245,198,84,0.9)]"
        >
          {/* Soft moving light shimmer */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-100/25 to-transparent -skew-x-12 animate-promo-shimmer"
          />

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 bg-amber-200 text-primary px-3 py-0.5 rounded-full text-xs font-extrabold shadow-sm">
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <span>מבצע החודש · ינואר</span>
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              </div>
              <p className="text-lg md:text-xl font-heebo font-extrabold text-amber-100 leading-snug drop-shadow-sm">
                100 ₪ מתנה לטיפול זוגי
              </p>
              <p className="text-xs sm:text-sm text-primary-foreground/90 font-medium">
                לכבוד תחילת השנה בחודש ינואר
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 shrink-0 bg-amber-200/95 hover:bg-amber-100 text-primary px-4 py-2 rounded-full text-sm font-bold shadow-md transition-colors">
              <span>למימוש במחשבון</span>
              <ArrowLeft className="w-4 h-4" />
            </span>
          </div>
        </Link>
      </motion.div>
    </motion.div>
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
          className="relative"
        >
          {/* Radiant golden glowing aura around the mid-page promo card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-[1.75rem] bg-gradient-to-l from-amber-400/75 via-yellow-200/90 to-amber-400/75 animate-promo-glow"
          />

          <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-gold-light/95 via-accent/65 to-sage-light/75 p-7 sm:p-10 shadow-[0_0_36px_rgba(245,198,84,0.45)] text-center">
            {/* Decorative soft glow */}
            <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-amber-300/25 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-primary/10 blur-2xl" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm sm:text-base font-bold shadow-md mb-5">
                <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>מבצע החודש</span>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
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
                  className="inline-flex items-center justify-center gap-2.5 bg-primary text-primary-foreground border-2 border-amber-300/70 px-8 py-4 rounded-full text-base sm:text-lg font-bold shadow-lg hover:bg-primary/90 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>למימוש המתנה בוואטסאפ</span>
                </motion.a>

                <motion.a
                  href="#treatments"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center justify-center gap-2 bg-background/85 text-primary border-2 border-primary/25 px-6 py-4 rounded-full text-base font-semibold hover:bg-background transition-colors shadow-sm"
                >
                  <span>לצפייה בתפריט הטיפולים</span>
                </motion.a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default MonthlyPromoSection;
