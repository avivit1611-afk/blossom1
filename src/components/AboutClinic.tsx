import { motion } from "framer-motion";
import { Sparkles, Stethoscope, Eye, HeartHandshake, Sprout } from "lucide-react";

const highlights = [
  {
    icon: Stethoscope,
    title: "ניסיון קליני עשיר",
    text: "עם למעלה מ-30 שנות ניסיון כקלינאית בכירה, אני מביאה לקליניקה הבנה עמוקה ומבוססת של המערכות הפיזיולוגיות והתהליכים המורכבים של הגוף. הניסיון הקליני העשיר שלי מאפשר לי לזהות צרכים בריאותיים בדיוק מרבי, ולשלב אותם בתוך מעטפת הוליסטית שרואה את האדם מעבר למדדים הרפואיים. עבורי, ניסיון קליני הוא לא רק ידע – הוא היכולת להקשיב למה שהגוף אומר, עוד לפני שהמטופל מדבר.",
  },
  {
    icon: Eye,
    title: "ראייה הוליסטית אינטגרטיבית",
    text: "הגישה שלי בקליניקה אינה מתמקדת רק בסימפטום או בקושי נקודתי, אלא באדם כמכלול. אני מאמינה שבריאות ורווחה (Well-being) הן תוצאה של איזון עדין בין הגוף הפיזי, הנפש, והסיפור האישי של כל מטופל. השילוב בין הידע הקליני המעמיק שצברתי לבין כלים מעולמות הרפואה המשלימה, מאפשר לי לראות את התמונה המלאה ולבנות נתיב ריפוי מדויק ומותאם אישית.",
  },
  {
    icon: HeartHandshake,
    title: "ליווי אישי ומעצים",
    text: 'אני מלווה אנשים בתהליכי התבגרות והזדקנות, תוך שילוב ייחודי בין עשרות שנות מומחיות קלינית לבין כלי אימון מתקדמים. המטרה שלי היא להפוך את שנות הבגרות לפרק של חיוניות, משמעות ובריאות מיטבית – שבו הגוף נתמך בידע מקצועי והנפש מועצמת ומוביל למימוש פוטנציאל מלא.',
  },
];

const AboutClinic = () => {
  return (
    <section id="about-clinic" className="py-14 md:py-20 bg-card" dir="rtl">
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
            הקליניקה שלי ואני
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-4">
            שמי אביבית פדלון, אחות מומחית קלינית בגריאטריה, בעלת וותק של 30 שנה ומעלה בתחום. במשך שלושה עשורים ראיתי אלפי מטופלים. למדתי שרפואה מצוינת יודעת להציל חיים, אבל רפואה אינטגרטיבית יודעת להעניק איכות לחיים האלו.
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-1">
            בקליניקה שלי,
          </p>
          <p className="text-lg max-w-3xl mx-auto leading-relaxed mb-1">
            <span className="text-[#006400] font-bold">״אביבית פדלון – רפואה אינטגרטיבית״</span>
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-4">
            אני מחברת בין הידע הרפואי המעמיק שלי לבין עולמות הריפוי המשלימים 
            והאימון האישי (Laser & Masterpiece Coaching).
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-6">
            אני מביאה אליך סטנדרט חדש של טיפול הוליסטי. 
            הקליניקה שלי היא הגשר בין העולם הקליני-אקדמי לבין עולמות הריפוי והתדרים. 
            כאן, הידע הרפואי שלי על הגוף המזדקן הופך לאומנות של ריפוי ושימור החיוניות.
          </p>
        </motion.div>

        {/* Vision */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 text-center bg-accent/40 rounded-2xl p-8 border border-border/30"
        >
          <Sprout className="w-7 h-7 text-secondary mx-auto mb-3" />
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-3">
            החזון שלי הוא להוביל אתכם בשביל החיים שיהפוך את תהליך ההתבגרות והריפוי למסע של צמיחה, מתוך הבנה שכל שלב בחיים הוא הזדמנות להתחדשות.
          </p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            כמו השפירית, שמסמלת עבורי את היכולת לטרנספורמציה והתחדשות – לצמוח מתוך השינוי.
          </p>
        </motion.div>

        {/* What I bring */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-14"
        >
          <h3 className="text-2xl font-heebo font-bold text-foreground text-center mb-10">
            מה אני מביאה איתי למפגש איתכם?
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {highlights.map((h, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 * i }}
                className="bg-background rounded-2xl p-6 text-center border border-border/50 shadow-sm"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent mb-4">
                  <h.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-base font-bold text-foreground font-heebo mb-2">{h.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{h.text}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-10 bg-secondary/15 border border-secondary/30 rounded-2xl p-8 text-center"
          >
            <p className="text-lg text-foreground max-w-3xl mx-auto leading-relaxed">
              בקליניקה שלי, אנחנו לומדים מהשפירית: להסתכל על החיים ב-360 מעלות, להשתנות באומץ ולשמור על החיוניות בכל גיל.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutClinic;
