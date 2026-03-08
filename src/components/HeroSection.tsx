import { motion } from "framer-motion";
import profileImg from "@/assets/avivit-profile.jpg";
import logo from "@/assets/logo.jpg";
import { Award, Eye, Heart } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background" dir="rtl">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 opacity-[0.04]">
        <div className="absolute top-20 right-20 w-96 h-96 rounded-full bg-primary blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-secondary blur-3xl" />
      </div>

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
              הילינג ספא אינטגרטיבי: חוויית וולנס שחוצה דורות ומחברת בין גוף לנשמה.
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heebo font-bold text-navy mb-1 leading-tight">
              אביבית פדלון
            </h1>
            <p className="text-sm text-muted-foreground mb-4 tracking-wide">MSN-NP</p>
            <p className="text-xl md:text-2xl text-primary font-medium mb-6 font-playfair">
              אחות מומחית עם 30 שנות ניסיון במערכת הבריאות, במחקר ובאקדמיה
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-3">
              מרחב שקט ומעוצב שמאפשר לגוף להרפות, למתח להתפוגג ולאנרגיה להתחדש.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-4">
              בין אם אתם בני 20 שמחפשים פסק זמן מהסטרס, או בני 90+ שרוצים לשמור על חיוניות – <strong className="text-foreground">תנו לגוף מתנה</strong> בטיפול מותאם אישית לצרכים שלכם.
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-4">
              במשך שלושה עשורים ראיתי אלפי מטופלים. למדתי ש<strong className="text-foreground">רפואה מצוינת יודעת להציל חיים, אבל רפואה אינטגרטיבית יודעת להעניק איכות לחיים האלו.</strong>
            </p>
            <p className="text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-8">
              היום, כשאנחנו מדברים על <strong className="text-foreground">Longevity</strong> (אריכות ימים), אנחנו כבר לא מדברים רק על 'איך לחיות יותר שנים' – אלא על איך להישאר חיוניים, חדים ובריאים בכל גיל. המדע המודרני מוכיח שמה שקורה בנפש שלנו, בנשימה שלנו ובתדרים שאנחנו סופגים, משנה באופן ישיר את ביטוי הגנים שלנו ומוריד דלקת בגוף.
            </p>
            <motion.a
              href="#about-clinic"
              className="inline-block bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-primary/90 transition-colors shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              גלו את הקליניקה
            </motion.a>
          </motion.div>
        </div>

        {/* Value pillars */}
        <motion.div
          className="mt-20 grid md:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {[
            {
              icon: <Award className="w-6 h-6 text-primary" />,
              title: "ניסיון קליני עשיר",
              text: "סמכות מקצועית בלתי מתפשרת שמבוססת על עשורים של עבודה במערכות הבריאות.",
            },
            {
              icon: <Eye className="w-6 h-6 text-secondary" />,
              title: "ראייה הוליסטית",
              text: "שימוש בכלים מעולם התדרים, הארומתרפיה והנומרולוגיה לצד טיפול רפואי מתקדם.",
            },
            {
              icon: <Heart className="w-6 h-6 text-primary" />,
              title: "ליווי אישי ומעצים",
              text: 'כמאמנת וכמומחית ל"זקנה מיטבית" (Optimal Aging), אני עוזרת למצוא חוסן, בהירות ואיזון.',
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              className="flex gap-4 p-5 rounded-xl bg-card border border-border"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.8 + i * 0.1 }}
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                {item.icon}
              </div>
              <div>
                <h3 className="font-bold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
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
