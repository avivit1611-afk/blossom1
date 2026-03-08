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
  // === ליווי תודעתי ורוחני ===
  {
    name: "NLP ואימון אינטגרטיבי",
    priceLocked: true,
    description: "שינוי דפוסי חשיבה מגבילים וקידום תהליכי צמיחה אישית באמצעות כלי NLP ואימון מקצועי.",
    benefits: ["שבירת דפוסים מגבילים", "בניית ביטחון עצמי", "בהירות בקבלת החלטות", "קידום צמיחה אישית"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 300 },
      { duration: "60 דק׳", minutes: 60, price: 400 },
      { duration: "90 דק׳", minutes: 90, price: 550 },
    ],
    accent: "gold",
  },
  {
    name: "אבחון ״רנטגן לנפש״ וטארוט",
    priceLocked: true,
    description: "קבלת תובנות עמוקות ודיוק הדרך באמצעות כלי אבחון ייחודיים שחושפים את מה שמתחת לפני השטח.",
    benefits: ["תובנות עמוקות על המצב הנוכחי", "בהירות לגבי כיוון החיים", "חשיפת חסמים נסתרים", "הכוונה לצעדים הבאים"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 200 },
      { duration: "45 דק׳", minutes: 45, price: 280 },
      { duration: "60 דק׳", minutes: 60, price: 350 },
    ],
    accent: "sage",
  },
  {
    name: "שחרור חסמים בעופרת",
    description: "טכניקה מסורתית עתיקה לניקוי אנרגיות כבדות ועין הרע, המשלבת ידע עממי עם אינטואיציה מפותחת.",
    benefits: ["ניקוי אנרגיות כבדות", "שחרור עין הרע", "תחושת קלות והתחדשות", "פתיחת חסמים אנרגטיים"],
    priceTiers: [
      { duration: "45 דק׳", minutes: 45, price: 250 },
    ],
    accent: "gold",
  },
  {
    name: "אבחון וטיפול מרחוק",
    priceLocked: true,
    description: "פתרונות נגישים לכל מי שלא נמצא פיזית בקליניקה — אותה איכות טיפולית, מכל מקום בעולם.",
    benefits: ["נגישות מכל מקום", "גמישות בקביעת מועדים", "איכות טיפולית מלאה", "מעקב ותמיכה מתמשכים"],
    priceTiers: [
      { duration: "30 דק׳", minutes: 30, price: 180 },
      { duration: "45 דק׳", minutes: 45, price: 260 },
      { duration: "60 דק׳", minutes: 60, price: 320 },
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
  onOpenPresentation?: (name: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const accentBorder = treatment.accent === "gold" ? "border-gold/30" : "border-sage/30";
  const accentDot = treatment.accent === "gold" ? "bg-primary" : "bg-secondary";
  const hasPresentation = hasTreatmentPresentation(treatment.name);

  return (
    <motion.div
      className={`rounded-2xl border ${accentBorder} bg-background overflow-hidden hover:shadow-xl transition-all duration-300`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
    >
      {/* Header - always visible */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-6 text-right flex items-start justify-between gap-4 hover:bg-accent/30 transition-colors"
      >
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-2.5 h-2.5 rounded-full ${accentDot} flex-shrink-0`} />
            <h3 className="text-lg font-bold text-foreground">{treatment.name}</h3>
            {hasPresentation && (
              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                מצגת
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed pr-5">
            {treatment.description}
          </p>
        </div>
        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Expandable content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-border">
              {/* Benefits */}
              <div className="mt-4 mb-5">
                <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  מה תקבלו מהטיפול:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {treatment.benefits.map((benefit) => (
                    <div key={benefit} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-primary mt-0.5">✦</span>
                      {benefit}
                    </div>
                  ))}
                </div>
              </div>

              {/* View presentation button */}
              {hasPresentation && (
                <Button
                  variant="outline"
                  className="w-full mb-4 border-primary/30 text-primary hover:bg-primary/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPresentation?.(treatment.name);
                  }}
                >
                  <Eye className="w-4 h-4 ml-2" />
                  צפייה במצגת הטיפול
                </Button>
              )}

              {/* Price tiers */}
              {treatment.priceLocked ? (
                <div className="bg-card rounded-xl p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    לפרטים ומחירים צרו קשר
                  </p>
                </div>
              ) : (
                <div className="bg-card rounded-xl p-4">
                  <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    מחירון לפי משך הטיפול:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {treatment.priceTiers.map((tier) => (
                      <div
                        key={tier.minutes}
                        className={`text-center p-3 rounded-lg border ${accentBorder} bg-background hover:shadow-md transition-shadow`}
                      >
                        <div className="text-xs text-muted-foreground mb-1">{tier.duration}</div>
                        <div className="text-xl font-bold text-foreground">₪{tier.price}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const TreatmentMenu = () => {
  const [selectedPresentation, setSelectedPresentation] = useState<string | null>(null);

  const categories = [
    { label: "אסתטיקה הוליסטית וטיפולי גוף", range: [2, 8] },
    { label: "סאונד הילינג – טיפול תדרים דרך 5 חושים", range: [0, 2] },
    { label: "ליווי תודעתי ורוחני", range: [8, 12] },
    { label: "מומחיות קלינית ו-Longevity", range: [12, 14] },
  ];

  const handleOpenPresentation = (treatmentName: string) => {
    setSelectedPresentation(treatmentName);
  };

  const handleClosePresentation = () => {
    setSelectedPresentation(null);
  };

  return (
    <section id="treatments" className="py-20 md:py-28 bg-background" dir="rtl">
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
          <div key={cat.label} className="mb-12">
            <motion.h3
              className="text-xl md:text-2xl font-bold text-foreground mb-5 flex items-center gap-3"
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-primary">
                {catIdx + 1}
              </span>
              {cat.label}
            </motion.h3>
            <div className="grid gap-4">
              {treatments.slice(cat.range[0], cat.range[1]).map((treatment, i) => (
                <TreatmentCard
                  key={treatment.name}
                  treatment={treatment}
                  index={i}
                  onOpenPresentation={handleOpenPresentation}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Treatment Series */}
        <div className="mb-12">
          <motion.h3
            className="text-xl md:text-2xl font-bold text-foreground mb-5 flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-sm font-bold text-primary">
              ★
            </span>
            סדרות טיפולים
          </motion.h3>

          <div className="grid md:grid-cols-2 gap-6">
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
          </div>
        </div>
      </div>
    </section>
  );
};

export default TreatmentMenu;
