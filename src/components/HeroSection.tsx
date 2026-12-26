import { motion } from "framer-motion";
import { Star, Sparkles, ClipboardCheck, Calculator } from "lucide-react";
import { Link } from "react-router-dom";
import profileImg from "@/assets/avivit-brand-portrait.jpeg";
import FloatingDragonfly from "@/components/FloatingDragonfly";
import { HeroPromoBanner } from "@/components/MonthlyPromoSection";
import { openHealthDeclarationChoiceModal } from "@/components/HealthDeclarationChoiceModal";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background" dir="rtl">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 opacity-[0.04]">
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full bg-primary blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-secondary blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-8 lg:pt-4 pb-8 w-full">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Profile Image */}
          <motion.div
            className="flex-shrink-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="relative">
              <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-gold-light shadow-2xl">
                <img
                  src={profileImg}
                  alt="אביבית פדלון - רפואה אינטגרטיבית"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute -inset-3 rounded-full border-2 border-primary/20 pointer-events-none" />
              <div className="absolute -inset-6 rounded-full border border-sage/10 pointer-events-none" />
            </div>
            {/* Dragonfly below profile image */}
            <FloatingDragonfly 
              className="relative mx-auto -mt-4" 
              size="lg" 
              opacity={0.25} 
              floatDuration={6}
            />
            <svg viewBox="0 0 200 60" className="w-48 md:w-72 mx-auto -mt-4 -mb-4">
              <defs>
                <path id="hero-curve" d="M 15,5 Q 100,55 185,5" fill="none" />
              </defs>
              <text className="fill-primary text-[11px] font-heebo font-semibold" opacity="0.7">
                <textPath href="#hero-curve" startOffset="50%" textAnchor="middle">
                  אביבית פדלון – רפואה אינטגרטיבית
                </textPath>
              </text>
            </svg>
          </motion.div>

          {/* Text Content */}
          <motion.div
            className="text-center lg:text-right flex-1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            
            <p className="text-2xl md:text-3xl font-bold mb-2 text-primary" dir="ltr">
              BLOSSOM-AVIVIT FADLON
            </p>
            <p className="text-xl md:text-2xl font-semibold mb-2 text-primary">
              הילינג ספא אינטגרטיבי
            </p>
            <p className="text-lg md:text-xl text-secondary font-semibold mb-2">
              חוויית וולנס שחוצה דורות ומחברת בין גוף לנשמה.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-6">
              מרחב ריפוי אינטגרטיבי שבו מדע, נשמה ותודעה נפגשים, ומוביל אנשים לצמיחה, בחירה חופשית ויצירה מודעת של חיים בריאים, שקטים ומדויקים.
            </p>
            <HeroPromoBanner />
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-4">
              <motion.a
                href="#treatments"
                className="inline-block bg-sage-light text-primary border border-primary/15 px-8 py-4 rounded-full text-lg font-medium hover:bg-sage-light/70 transition-colors shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                גלו את מעטפת הטיפולים
              </motion.a>
              <motion.a
                href="#treatment-series"
                className="inline-block bg-gold-light text-foreground border border-secondary/15 px-8 py-4 rounded-full text-lg font-medium hover:bg-gold-light/70 transition-colors shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                סדרות טיפולים
              </motion.a>
              <motion.a
                href="#testimonials"
                onClick={() => window.dispatchEvent(new Event("open-testimonials"))}
                className="inline-flex items-center gap-2 bg-accent/80 text-primary border border-secondary/20 px-8 py-4 rounded-full text-lg font-medium hover:bg-accent transition-colors shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Star className="w-4 h-4 fill-secondary text-secondary" />
                המלצות
              </motion.a>
              <motion.a
                href="#client-portal"
                className="inline-flex flex-col items-center justify-center bg-primary text-primary-foreground border border-gold-light/60 px-7 py-3 rounded-full hover:bg-primary/90 transition-colors shadow-lg text-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="inline-flex items-center gap-2 text-lg font-semibold leading-tight">
                  <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                  <span>הצטרפות למועדון VIP</span>
                </span>
                <span className="text-xs text-amber-100/90 font-normal mt-0.5 leading-tight">
                  להטבות, עדכון מבצעים ומתנת יום הולדת
                </span>
              </motion.a>
              <motion.a
                href="#contact"
                className="inline-block border-2 border-primary/30 text-primary px-8 py-4 rounded-full text-lg font-medium hover:bg-sage-light/70 transition-colors shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                קבעו תור / צרו קשר
              </motion.a>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/quote"
                  className="inline-flex items-center gap-2 bg-gold-light text-primary border border-secondary/30 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gold-light/80 transition-colors shadow-md"
                >
                  <Calculator className="w-5 h-5 text-primary shrink-0" />
                  <span>מחשבון הצעת מחיר</span>
                </Link>
              </motion.div>
              <motion.button
                type="button"
                onClick={openHealthDeclarationChoiceModal}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-accent text-primary border border-primary/20 px-8 py-4 rounded-full text-lg font-semibold hover:bg-accent/80 transition-colors shadow-md cursor-pointer"
              >
                <ClipboardCheck className="w-5 h-5 text-primary shrink-0" />
                <span>הצהרת בריאות</span>
              </motion.button>
            </div>
            <p className="text-lg md:text-xl font-bold text-primary max-w-xl leading-relaxed mb-4">
              מתוך ידיעה שגוף האדם מתחיל תהליך הזדקנות כבר בגיל <span className="text-2xl md:text-3xl">20</span>
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-4">
              אני יודעת שהזדקנות מיטבית (Optimal Aging) היא לא עניין של גנטיקה בלבד – היא בחירה מודעת. כחוקרת ומרצה בתחום הגריאטריה והלונגיבטי, אני מבינה שטיפול מניעתי ותמיכה בתאים הם המפתח לחיים מלאי חיוניות וזוהר בכל גיל. בקליניקה שלי, אני רותמת את הידע הרפואי המעמיק ביותר כדי להאט את השעון הביולוגי שלך ולהחזיר לגוף ולנפש את האיזון שהם מבקשים.
            </p>
            <p className="text-lg md:text-xl font-bold text-secondary max-w-xl leading-relaxed mb-4">
              בין אם אתן בנות 20+ שמחפשות פסק זמן מהסטרס, או בנות 90+ שרוצות לשמור על חיוניות – תנו לגוף מתנה בטיפול מותאם אישית לצרכים שלכן.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed">
              היום, כשאנחנו מדברים על Longevity (אריכות ימים), אנחנו מבינים שהמטרה היא הערכת Healthspan, "תוחלת הבריאות", על איך להישאר חיוניים, חדים, בריאים ומשמעותיים בכל גיל. המדע המודרני מוכיח שמה שקורה בנפש שלנו, בנשימה שלנו ובתדרים שאנחנו סופגים, משנה באופן ישיר את ביטוי הגנים שלנו ומוריד דלקת בגוף.
            </p>
          </motion.div>
        </div>

        {/* Value pillars */}
      </div>
    </section>
  );
};

export default HeroSection;
