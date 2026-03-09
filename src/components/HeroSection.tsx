import { motion } from "framer-motion";
import profileImg from "@/assets/avivit-profile.jpg";
import logo from "@/assets/logo.jpg";
import dragonflyBg from "@/assets/dragonfly-bg.png";
import { Award, Eye, Heart } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background" dir="rtl">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 opacity-[0.04]">
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full bg-primary blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-secondary blur-3xl" />
      </div>

      {/* Decorative dragonfly */}
      <motion.img
        src={dragonflyBg}
        alt=""
        aria-hidden="true"
        className="absolute top-10 left-10 w-64 h-64 md:w-96 md:h-96 opacity-[0.08] pointer-events-none select-none"
        initial={{ opacity: 0, rotate: -10 }}
        animate={{ opacity: 0.08, rotate: 0 }}
        transition={{ duration: 2, ease: "easeOut" }}
      />
      <motion.img
        src={dragonflyBg}
        alt=""
        aria-hidden="true"
        className="absolute bottom-20 right-10 w-48 h-48 md:w-72 md:h-72 opacity-[0.05] pointer-events-none select-none rotate-45"
        initial={{ opacity: 0, rotate: 35 }}
        animate={{ opacity: 0.05, rotate: 45 }}
        transition={{ duration: 2.5, ease: "easeOut", delay: 0.5 }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 w-full">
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
          </motion.div>

          {/* Text Content */}
          <motion.div
            className="text-center lg:text-right flex-1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <img src={logo} alt="אביבית פדלון - רפואה אינטגרטיבית" className="w-24 h-24 mx-auto lg:mx-0 lg:mr-0 mb-4 rounded-lg shadow-md object-contain bg-cream" />
            <p className="text-lg md:text-xl text-secondary font-semibold mb-2">
              הילינג ספא אינטגרטיבי חוויית וולנס שחוצה דורות ומחברת בין גוף לנשמה.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-3">
              מרחב שקט ומעוצב שמאפשר לגוף להרפות, למתח להתפוגג ולאנרגיה להתחדש.
            </p>
            <p className="text-lg md:text-xl font-bold text-primary max-w-xl leading-relaxed mb-4">
              ידעת שגוף האדם מתחיל את תהליכי ההזדקנות שלו כבר בגיל <span className="text-2xl md:text-3xl">20</span>?
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-4">
              הזדקנות מיטבית (Optimal Aging) היא לא עניין של גנטיקה בלבד – היא בחירה מודעת. כחוקרת ומרצה בתחום הגריאטריה והלונגיבטי, אני יודעת שטיפול מניעתי ותמיכה בתאים הם המפתח לחיים מלאי חיוניות וזוהר בכל גיל. בקליניקה שלי, אני רותמת את הידע הרפואי המעמיק ביותר כדי להאט את השעון הביולוגי שלך ולהחזיר לגוף ולנפש את האיזון שהם מבקשים.
            </p>
            <p className="text-lg md:text-xl font-bold text-secondary max-w-xl leading-relaxed mb-4">
              בין אם אתן בנות 20+ שמחפשות פסק זמן מהסטרס, או בנות 90+ שרוצות לשמור על חיוניות – תנו לגוף מתנה בטיפול מותאם אישית לצרכים שלכן.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-8">
              היום, כשאנחנו מדברים על Longevity (אריכות ימים), אנחנו מבינים שהערכת Healthspan, "תוחלת הבריאות", על איך להישאר חיוניים, חדים, בריאים ומשמעותיים בכל גיל. המדע המודרני מוכיח שמה שקורה בנפש שלנו, בנשימה שלנו ובתדרים שאנחנו סופגים, משנה באופן ישיר את ביטוי הגנים שלנו ומוריד דלקת בגוף.
            </p>
            <motion.a
              href="#treatments"
              className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-primary/90 transition-colors shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              גלו את מעטפת הטיפולים
            </motion.a>
          </motion.div>
        </div>

        {/* Value pillars */}
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center pt-2">
          <div className="w-1.5 h-3 bg-muted-foreground/40 rounded-full" />
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
