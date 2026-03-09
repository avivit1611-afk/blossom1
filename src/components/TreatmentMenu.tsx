import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Clock, ChevronDown, ChevronUp, Sparkles, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import TreatmentDetailModal from "./TreatmentDetailModal";
import { hasTreatmentPresentation, getTreatmentPresentation } from "@/data/treatmentPresentations";

interface PriceTier {
  duration: string;
  minutes: number;
  price: number;
}

interface Treatment {
  name: string;
  description: string;
  benefits: string[];
  priceTiers: PriceTier[];
  accent: "gold" | "sage";
  hidden?: boolean;
  priceLocked?: boolean;
}

const treatments: Treatment[] = [
  // === סאונד הילינג ===
  {
    name: "טיפול בקערות טיבטיות וקולנים",
    description: "ריפוי בתדרים שחודרים לעומק הרקמות ומאזנים את מרכזי האנרגיה בגוף. הצלילים יוצרים תהודה עמוקה שמשחררת מתחים.",
    benefits: ["איזון מרכזי אנרגיה (צ׳אקרות)", "שחרור מתחים עמוקים", "שיפור איכות השינה", "הרגעת מערכת העצבים"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 180 },
      { duration: "45 דק׳", minutes: 45, price: 260 },
      { duration: "60 דק׳", minutes: 60, price: 320 },
      { duration: "90 דק׳", minutes: 90, price: 450 },
    ],
    accent: "sage",
  },
  {
    name: "סאונד הילינג קבוצתי",
    description: "חוויית ריפוי קבוצתית בכלי נגינה עתיקים ממזרח וממערב. מרחב משותף של הרפיה עמוקה ואיזון אנרגטי.",
    benefits: ["חוויה קבוצתית מעצימה", "הרפיה עמוקה", "איזון אנרגטי", "מחיר נגיש"],
    priceTiers: [
      { duration: "60 דק׳", minutes: 60, price: 180 },
    ],
    accent: "sage",
  },
  // === אסתטיקה הוליסטית וטיפולי גוף ===
  {
    name: "ספא ראש יפני",
    description: "חוויה מרגיעה עמוקה ושחרור לחצים דרך עיסוי ממוקד בקרקפת, פנים וצוואר בטכניקה יפנית מסורתית.",
    benefits: ["שחרור מתחים בראש ובצוואר", "שיפור מחזור הדם בקרקפת", "הרגעה עמוקה ושינה טובה", "חיזוק שורשי השיער"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 400 },
      { duration: "90 דק׳", minutes: 90, price: 500 },
    ],
    accent: "gold",
  },
  {
    name: "עיסוי לימפטי בהזרמה ידנית (שיטת בויה)",
    description: "עיסוי עדין וממוקד המסייע בניקוז רעלים והפחתת נפיחויות. שיטת בויה מבוססת על הזרמה ידנית של מערכת הלימפה.",
    benefits: ["ניקוז רעלים מהגוף", "הפחתת נפיחויות ובצקות", "חיזוק המערכת החיסונית", "שיפור מחזור הדם"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 200 },
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 400 },
      { duration: "90 דק׳", minutes: 90, price: 500 },
    ],
    accent: "gold",
  },
  {
    name: "Sculptural Massage",
    description: "פיסול פנים טבעי וחיזוק שרירי הפנים במגע עמוק ומדויק. טכניקה שמעניקה מראה צעיר ומוצק ללא ניתוח.",
    benefits: ["פיסול והרמת קווי הפנים", "חיזוק שרירי הפנים", "שיפור גמישות העור", "מראה צעיר וזוהר"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 400 },
      { duration: "75 דק׳", minutes: 75, price: 450 },
    ],
    accent: "sage",
  },
  {
    name: "כוסות רוח וטייפינג",
    description: "שיטות מסורתיות מוכחות לטיפול בכאב ושיפור זרימת הדם. שילוב של כוסות רוח עם טייפינג לתוצאות מיטביות.",
    benefits: ["הקלה בכאבי שרירים ומפרקים", "שיפור זרימת הדם", "שחרור שרירים תפוסים", "הפחתת דלקות"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 180 },
      { duration: "45 דק׳", minutes: 45, price: 250 },
    ],
    accent: "gold",
  },
  {
    name: "AromaTouch dōTERRA",
    description: "טכניקת מגע ייחודית המשלבת 8 שמנים אתריים טהורים של dōTERRA לאיזון הגוף והנפש בפרוטוקול מובנה.",
    benefits: ["איזון מערכתי של הגוף", "הפחתת מתח ולחץ", "חיזוק המערכת החיסונית", "שיפור מצב הרוח"],
    priceTiers: [
      { duration: "60 דק׳", minutes: 60, price: 350 },
    ],
    accent: "sage",
  },
  {
    name: "עיסוי קצוות",
    description: "עיסוי ממוקד בקצוות הגוף – ידיים, כפות רגליים וראש. טיפול מרגיע ומאזן שמשפר את זרימת הדם ומפחית מתחים.",
    benefits: ["שיפור זרימת הדם בקצוות", "הרפיה עמוקה", "הפחתת מתחים ולחצים", "איזון אנרגטי כללי"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 450 },
      { duration: "90 דק׳", minutes: 90, price: 500 },
    ],
    accent: "gold",
  },
  {
    name: "טיפולים משלימים",
    description: "טיפולים משלימים להעצמת חוויית הטיפול. כדורי מסאג׳ לשחרור שרירים עמוק ואבנים חמות להרפיה ואיזון אנרגטי.",
    benefits: ["כדורי מסאג׳ – שחרור נקודות מתח", "אבנים חמות – הרפיה עמוקה", "שיפור זרימת הדם", "השלמה אידיאלית לכל טיפול"],
    priceTiers: [
      { duration: "כדורי מסאג׳ 15 דק׳", minutes: 15, price: 100 },
      { duration: "אבנים חמות 15 דק׳", minutes: 15, price: 100 },
    ],
    accent: "sage",
  },
  // === ליווי תודעתי ורוחני ===
  {
    name: "NLP ואימון אינטגרטיבי",
    priceLocked: true,
    description: "שינוי דפוסי חשיבה מגבילים וקידום תהליכי צמיחה אישית באמצעות כלי NLP ואימון מקצועי.",
    benefits: ["שבירת דפוסים מגבילים", "בניית ביטחון עצמי", "בהירות בקבלת החלטות", "קידום צמיחה אישית"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 300 },
      { duration: "60 דק׳", minutes: 60, price: 400 },
    ],
    accent: "gold",
  },
  {
    name: "שחרור חסמים בעופרת",
    description: "שיטה עתיקה לזיהוי ושחרור חסמים רגשיים ואנרגטיים. תהליך אינטואיטיבי של הקשבה פנימית וניקוי.",
    benefits: ["זיהוי חסמים נסתרים", "שחרור מטענים רגשיים", "תחושת קלות והתחדשות", "בהירות ומיקוד"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 250 },
    ],
    accent: "sage",
  },
  {
    name: "קריאה בקלפי טארוט",
    description: "קריאה אינטואיטיבית בקלפי טארוט כמראה לנפש. כלי להבנה עמוקה של מצבים, אתגרים וכיוונים בחיים.",
    benefits: ["מבט חדש על מצבים קיימים", "חיבור לאינטואיציה", "בהירות בקבלת החלטות", "הכוונה רוחנית"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 150 },
      { duration: "60 דק׳", minutes: 60, price: 300 },
    ],
    accent: "gold",
  },
  {
    name: "הנחיית מדיטציה",
    description: "מדיטציה מודרכת המותאמת אישית לצרכים שלך. שילוב טכניקות נשימה, דמיון מודרך והרפיה עמוקה.",
    benefits: ["הרגעת מערכת העצבים", "שיפור מיקוד וריכוז", "הפחתת חרדה ומתח", "חיבור פנימי עמוק"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 150 },
      { duration: "60 דק׳", minutes: 60, price: 300 },
    ],
    accent: "sage",
  },
  // === מומחיות קלינית ===
  {
    name: "ליווי רפואי מקצועי",
    priceLocked: true,
    description: "ייעוץ מבוסס ידע קליני רחב של אחות מומחית עם שנים של ניסיון במערכות בריאות מובילות.",
    benefits: ["הערכה מקצועית מקיפה", "תוכנית טיפול מותאמת אישית", "ליווי צמוד לאורך הדרך", "חיבור בין רפואה ורוח"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 450 },
      { duration: "90 דק׳", minutes: 90, price: 600 },
    ],
    accent: "gold",
  },
  {
    name: "Longevity Consulting",
    priceLocked: true,
    description: "ייעוץ לבריאות ארוכת טווח והזדקנות מיטבית (Optimal Aging). תוכנית אישית לחיים ארוכים ובריאים.",
    benefits: ["תוכנית בריאות ארוכת טווח", "מניעת מחלות הזדקנות", "שיפור איכות החיים", "ייעוץ תזונתי ואורח חיים"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 350 },
      { duration: "60 דק׳", minutes: 60, price: 450 },
      { duration: "90 דק׳", minutes: 90, price: 600 },
    ],
    accent: "sage",
  },
];

const TreatmentCard = ({ 
  treatment, 
  index, 
  onOpenPresentation 
}: { 
  treatment: Treatment; 
  index: number; 
  onOpenPresentation: (name: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasPresentation = hasTreatmentPresentation(treatment.name);
  const accentBorder = treatment.accent === "gold" ? "border-gold/30" : "border-sage/30";
  const accentBg = treatment.accent === "gold" ? "bg-gold-light/50" : "bg-sage-light/50";

  return (
    <motion.div
      className={`rounded-2xl border ${accentBorder} ${accentBg} overflow-hidden`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
    >
      <button
        className="w-full text-right p-5 flex items-center justify-between gap-4"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex-1">
          <h4 className="text-lg font-bold text-foreground">{treatment.name}</h4>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{treatment.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {hasPresentation && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPresentation(treatment.name);
              }}
            >
              <Eye className="w-4 h-4" />
            </Button>
          )}
          {isOpen ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4">
              {treatment.benefits.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    עם מה יוצאים מהטיפול
                  </h5>
                  <ul className="grid grid-cols-2 gap-1.5">
                    {treatment.benefits.map((b) => (
                      <li key={b} className="text-sm text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">✦</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  {treatment.priceLocked ? "משך הטיפול" : "משך ומחיר"}
                </h5>
                <div className="flex flex-wrap gap-2">
                  {treatment.priceTiers.map((tier) => (
                    <div
                      key={tier.duration}
                      className="bg-background rounded-xl px-4 py-2.5 text-center border border-border min-w-[100px]"
                    >
                      <div className="text-xs text-muted-foreground">{tier.duration}</div>
                      {!treatment.priceLocked && (
                        <div className="text-lg font-bold text-foreground">₪{tier.price}</div>
                      )}
                    </div>
                  ))}
                </div>
                {treatment.priceLocked && (
                  <p className="text-xs text-muted-foreground mt-2">* המחיר נקבע בהתאם לתוכנית הטיפול האישית</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TreatmentMenu = () => {
  const [selectedPresentation, setSelectedPresentation] = useState<string | null>(null);
  const [openCategories, setOpenCategories] = useState<Record<number, boolean>>({});
  const [seriesOpen, setSeriesOpen] = useState(false);

  const toggleCategory = (idx: number) => {
    setOpenCategories(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const categories = [
    { label: "אסתטיקה הוליסטית וטיפולי גוף", range: [2, 9] },
    { label: "סאונד הילינג – טיפול תדרים דרך 5 חושים", range: [0, 2] },
    { label: "ליווי תודעתי ורוחני", range: [9, 13] },
    { label: "מומחיות קלינית ו-Longevity", range: [13, 15] },
  ];

  const handleOpenPresentation = (treatmentName: string) => {
    setSelectedPresentation(treatmentName);
  };

  const handleClosePresentation = () => {
    setSelectedPresentation(null);
  };

  return (
    <section id="treatments" className="py-14 md:py-20 bg-background" dir="rtl">
      {/* Treatment Detail Modal */}
      <TreatmentDetailModal
        isOpen={!!selectedPresentation}
        onClose={handleClosePresentation}
        presentation={selectedPresentation ? getTreatmentPresentation(selectedPresentation) : null}
      />

      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-heebo font-bold text-foreground mb-4">
            מעטפת הטיפולים
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            כל טיפול מותאם אישית. לחצו על הטיפול לפרטים מלאים ומחירון.
          </p>
        </motion.div>

        {categories.map((cat, catIdx) => (
          <div key={cat.label} className="mb-8">
            <motion.button
              className="w-full text-xl md:text-2xl font-bold text-foreground flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity py-3"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              onClick={() => toggleCategory(catIdx)}
            >
              <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-primary">
                {catIdx + 1}
              </span>
              {cat.label}
              {openCategories[catIdx] ? (
                <ChevronUp className="w-5 h-5 text-muted-foreground mr-auto" />
              ) : (
                <ChevronDown className="w-5 h-5 text-muted-foreground mr-auto" />
              )}
            </motion.button>
            <AnimatePresence>
              {openCategories[catIdx] && (
                <motion.div
                  className="grid gap-4 mt-4"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {treatments.slice(cat.range[0], cat.range[1]).map((treatment, i) => (
                    <TreatmentCard
                      key={treatment.name}
                      treatment={treatment}
                      index={i}
                      onOpenPresentation={handleOpenPresentation}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {/* Treatment Series */}
        <div className="mb-8">
          <motion.button
            className="w-full text-xl md:text-2xl font-bold text-foreground flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity py-3"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            onClick={() => setSeriesOpen(!seriesOpen)}
          >
            <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-primary">
              ★
            </span>
            סדרות טיפולים
            {seriesOpen ? (
              <ChevronUp className="w-5 h-5 text-muted-foreground mr-auto" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted-foreground mr-auto" />
            )}
          </motion.button>

          <AnimatePresence>
            {seriesOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            {/* Series 1 - Contouring */}
            <motion.div
              className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-gold-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת טיפולי גוף</h4>
              <p className="text-muted-foreground text-sm mb-4">
                עיסוי לימפטי / טיפול ארומטאצ׳ – סדרה של 6 טיפולים
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  6 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  60 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-gold/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪1,800</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪2,100</div>
              </div>
            </motion.div>

            {/* Series 2 - Firming */}
            <motion.div
              className="rounded-2xl border-2 border-sage/40 bg-gradient-to-br from-sage-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="absolute top-3 left-3 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת סאונד הילינג</h4>
              <p className="text-muted-foreground text-sm mb-4">
                סדרה של 6 טיפולי סאונד הילינג לאיזון עמוק ושחרור מתחים
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  6 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  60 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-sage/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪2,000</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪2,700</div>
              </div>
            </motion.div>


            {/* Series 3 - Japanese Head Spa */}
            <motion.div
              className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-gold-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת ספא ראש יפני</h4>
              <p className="text-muted-foreground text-sm mb-4">
                סדרה של 4 טיפולי ספא ראש יפני לשחרור מתחים עמוק
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  4 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  45 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-gold/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪1,200</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪1,400</div>
              </div>
            </motion.div>

            {/* Series 4 - Sculptural Massage */}
            <motion.div
              className="rounded-2xl border-2 border-sage/40 bg-gradient-to-br from-sage-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="absolute top-3 left-3 bg-secondary text-secondary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת Sculptural Massage</h4>
              <p className="text-muted-foreground text-sm mb-4">
                סדרה של 4 טיפולי פיסול פנים לחיזוק ומיצוק
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  4 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  45 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-sage/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪1,200</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪1,400</div>
              </div>
            </motion.div>

            {/* Series 5 - עיסוי קצוות */}
            <motion.div
              className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-gold-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת עיסוי קצוות</h4>
              <p className="text-muted-foreground text-sm mb-4">
                סדרה של 4 טיפולי עיסוי קצוות לשחרור מתחים עמוק
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  4 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  45 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-gold/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪1,200</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪1,400</div>
              </div>
            </motion.div>

            {/* Series 6 - AromaTouch */}
            <motion.div
              className="rounded-2xl border-2 border-gold/40 bg-gradient-to-br from-gold-light/50 to-background p-6 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                חיסכון!
              </div>
              <h4 className="text-xl font-bold text-foreground mb-2">סדרת AromaTouch</h4>
              <p className="text-muted-foreground text-sm mb-4">
                סדרה של 6 טיפולי ארומטאצ׳ לאיזון הגוף והנפש
              </p>
              <div className="space-y-2 mb-5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="text-primary">✦</span>
                  6 טיפולים
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary" />
                  60 דקות לטיפול
                </div>
              </div>
              <div className="bg-background rounded-xl p-4 text-center border border-gold/20">
                <div className="text-xs text-muted-foreground mb-1">מחיר לסדרה</div>
                <div className="text-3xl font-bold text-foreground">₪1,800</div>
                <div className="text-xs text-muted-foreground mt-1">במקום ₪2,100</div>
              </div>
            </motion.div>
          </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default TreatmentMenu;
