import { Quote, FileText, ChevronDown, Star, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import testimonialLetter from "@/assets/testimonial-letter.jpeg";
import FloatingDragonfly from "@/components/FloatingDragonfly";

// Paste your Google Business Profile review link here (e.g. https://g.page/r/.../review)
const GOOGLE_REVIEWS_URL = "";

const testimonials = [
  {
    text: `הגעתי לאביבית עם נפיחות וכבדות ברגליים שהקשו עליי בתפקוד היום-יומי. הטיפול התחיל באמבטיה פושרת לכפות הרגלים, בחרתי בטקס ארומתרפי ריח שליווה אותי לאורך הטיפול. העיסוי הלימפטי שלה היה פשוט הצלה.\n\nמעבר לידע הרפואי המרגיע שלה כקלינאית, הטיפול עצמו היה עדין אך עוצמתי בצורה בלתי רגילה.\n\nיצאתי מהקליניקה עם תחושת קלילות שלא הרגשתי שנים.\n\nאביבית יודעת בדיוק מה הגוף צריך.`,
    title: "הנפיחות ברגליים פשוט נעלמה",
    author: "מרים ל.",
  },
  {
    text: `הטיפול בקערות הטיבטיות קולנים ותדרי האור אצל אביבית הוא חוויה שקשה להסביר במילים. הצלילים והתנודות שהקערות מפיקות פשוט 'מסדרים' את הגוף מחדש. הרגשתי איך כל המתח שנאגר בתוכי פשוט נמס לתוך התדרים. השילוב עם עבודה של תדרי אור הוסיף בהירות ושקט שנשאר איתי ימים ארוכים.`,
    title: "איזון ושקט פנימי עמוק",
    author: "רונית א.",
  },
  {
    text: `סאונד הילינג עם אביבית זה הרבה מעבר להאזנה לצלילים. כמי שמגיעה מרקע קליני עשיר, אביבית משתמשת בסאונד בצורה מדויקת כדי להרגיע את מערכת העצבים. הרגשתי איך דפיקות הלב מאטות והשרירים משתחררים. זו מתנה מדהימה לכל מי שחווה סטרס וזקוק להטענה מחדש.`,
    title: "ריפוי אמיתי לגוף ולנפש",
    author: "אילנה ש.",
  },
  {
    text: `הסאונד הילינג אצל אביבית לקח אותי למסע פנימי עמוק מלווה בדמיון מודרך והקשבה עמוקה לגוף. הכלים המיוחדים שהיא משתמשת בהם יוצרים מעטפת של צלילים שחודרת ישר ללב. הרגשתי מוגנת, עטופה ומחוברת לעצמי בצורה שלא חוויתי קודם. השילוב של ארומתרפיה יחד עם הריפוי בצליל הופך את הטיפול למשהו שלם וייחודי.`,
    title: "מסע מרגש של חיבור לעצמי",
    author: "דנה כ.",
  },
  {
    text: `הגעתי לאביבית לספא ראש ולא ידעתי למה לצפות. זו הייתה אחת החוויות הכי מרגיעות שעברתי. העיסוי המדויק בקרקפת ועיסוי קצוות, השילוב של השמנים האתריים וריח המדויק לי עם הידיים המיומנות של אביבית פשוט שחררו ממני מתח של שבועות. הרגשתי שכל זרימת הדם לראש משתפרת והמחשבות פשוט נרגעו.\n\nזה הרבה מעבר לטיפול — עברתי מסע מדהים שמעניק שקט נפשי אמיתי.`,
    title: "ספא ראש — חוויה מרגיעה מעבר לדמיון",
    author: "סיגל ו.",
  },
  {
    text: `ספא הראש אצל אביבית הוא חוויה רב-חושית מדהימה. השילוב של המגע המדויק בקרקפת יחד עם ריחות הארומתרפיה והצלילים המרפאים ברקע יצרו אצלי תחושת ניתוק מוחלט מהרעש שבחוץ. כאחת שמגיעה עם רקע רפואי, אביבית משרה ביטחון ורוגע שאין לאף אחת אחרת. יצאתי מהטיפול עם תחושת קלילות ורעננות מופלאה. מומלץ בחום!`,
    title: "חוויה רב-חושית מדהימה",
    author: "מיכל ר.",
  },
];

const LetterImage = () => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className={`cursor-pointer transition-all duration-300 ${expanded ? "" : "max-h-80 overflow-hidden rounded-xl relative"}`}
      onClick={() => setExpanded(!expanded)}
    >
      <img
        src={testimonialLetter}
        alt="מכתב תודה והערכה מסימה שרויטמן ושרית פיינשטיין"
        className="w-full rounded-xl"
      />
      {!expanded && (
        <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-card to-transparent flex items-end justify-center pb-3">
          <span className="text-xs text-primary font-semibold">לחצי להרחבה</span>
        </div>
      )}
    </div>
  );
};

const TestimonialsSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const openFromNavigation = () => setIsOpen(true);
    const checkHash = () => {
      if (window.location.hash === "#testimonials") {
        setIsOpen(true);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    window.addEventListener("open-testimonials", openFromNavigation);
    return () => {
      window.removeEventListener("hashchange", checkHash);
      window.removeEventListener("open-testimonials", openFromNavigation);
    };
  }, []);

  return (
    <section id="testimonials" className="relative pt-14 pb-8 bg-accent/30" dir="rtl">
      <FloatingDragonfly className="bottom-10 left-1/2 -translate-x-1/2" size="md" opacity={0.15} delay={1} rotate={15} floatDuration={11} />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground font-heebo mb-3">
            מה אומרות המטופלות
          </h2>
          <div className="w-20 h-1 bg-secondary mx-auto rounded-full" />
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 bg-card border border-border/50 rounded-full px-6 py-3 shadow-sm hover:shadow-md transition-all duration-300 text-primary font-semibold font-heebo"
          >
            <span>{isOpen ? "סגירת ההמלצות" : "לחצי לקריאת ההמלצות"}</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>

          {GOOGLE_REVIEWS_URL && (
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-gold-light text-primary border border-secondary/30 rounded-full px-6 py-3 shadow-sm hover:shadow-md transition-all duration-300 font-semibold font-heebo"
            >
              <Star className="w-4 h-4 fill-secondary text-secondary" />
              <span>השאירו המלצה בגוגל</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="grid md:grid-cols-2 gap-8 pt-4">
                {testimonials.map((t, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="bg-card rounded-2xl p-7 shadow-sm border border-border/50 relative"
                  >
                    <Quote className="absolute top-5 left-5 w-8 h-8 text-secondary/30 rotate-180" />
                    <h3 className="text-lg font-bold text-primary mb-3 font-heebo">
                      "{t.title}"
                    </h3>
                    <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-line mb-4">
                      {t.text}
                    </p>
                    <p className="text-secondary font-semibold text-sm">
                      — {t.author}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Thank-you letter */}
              <div className="mt-12">
                <div className="bg-card rounded-2xl p-7 shadow-sm border border-border/50 max-w-2xl mx-auto text-center">
                  <FileText className="w-8 h-8 text-secondary/60 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-primary mb-2 font-heebo">
                    מכתב תודה והערכה מרגשת
                  </h3>
                  <p className="text-muted-foreground text-sm mb-5">
                    מכתב תודה שנשלח לקופת חולים כללית — סימה שרויטמן ושרית פיינשטיין (הבת)
                  </p>
                  <LetterImage />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-10 text-center">
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            בואו נלמד מהשפירית להשתנות באומץ ולשמור על החיוניות בכל גיל.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
