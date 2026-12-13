import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Clock,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Eye,
  Heart,
  Flower2,
  Sun,
  MessageCircle,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import TreatmentDetailModal from "./TreatmentDetailModal";
import {
  hasTreatmentPresentation,
  getTreatmentPresentation,
} from "@/data/treatmentPresentations";

interface PriceTier {
  duration?: string;
  price: number;
}

interface Treatment {
  name: string;
  durationSummary?: string;
  priceSummary: string;
  description: string;
  benefits: string[];
  priceTiers: PriceTier[];
  accent: "gold" | "sage";
}

interface TreatmentPackage {
  title: string;
  duration: string;
  price: string;
  oldPrice: string;
}

interface TreatmentCategoryGroup {
  id: string;
  label: string;
  subtitle?: string;
  icon: "flower" | "heart" | "sun";
  treatments: Treatment[];
  packages: TreatmentPackage[];
  packageNote: string;
}

const treatmentCategories: TreatmentCategoryGroup[] = [
  {
    id: "spa-experiences",
    label: "חוויות ספא · מותאם גם לזוגות",
    icon: "flower",
    treatments: [
      {
        name: "ספא ראש יפני",
        durationSummary: "60 / 90 דק׳",
        priceSummary: "450 / 550 ₪",
        description:
          "עיסוי אנטי-סטרס לקרקפת, בליווי ארומתרפיה וסאונד הילינג. מותאם גם כחוויה זוגית מפנקת.",
        benefits: [
          "שחרור מתחים בראש ובצוואר",
          "שילוב ארומתרפיה וסאונד הילינג",
          "שיפור מחזור הדם בקרקפת",
          "הרגעה עמוקה ושינה טובה",
        ],
        priceTiers: [
          { duration: "60 דק׳", price: 450 },
          { duration: "90 דק׳", price: 550 },
        ],
        accent: "gold",
      },
      {
        name: "טיפול קיצ'י",
        durationSummary: "30 / 45 דק׳",
        priceSummary: "200 / 300 ₪",
        description:
          "מגע מלטף במרקמים, משולב בתדרי אור, צליל וארומתרפיה. מותאם גם לזוגות.",
        benefits: [
          "מגע מלטף במרקמים מרגיעים",
          "שילוב תדרי אור, צליל וארומתרפיה",
          "הרפיה עמוקה והפגת סטרס",
          "מותאם גם לחוויה זוגית",
        ],
        priceTiers: [
          { duration: "30 דק׳", price: 200 },
          { duration: "45 דק׳", price: 300 },
        ],
        accent: "sage",
      },
    ],
    packages: [
      {
        title: "ספא ראש · 5 טיפולים",
        duration: "60 דק׳",
        price: "1,800 ₪",
        oldPrice: "במקום 2,250 ₪",
      },
      {
        title: "קיצ'י · 5 טיפולים",
        duration: "30 דק׳",
        price: "750 ₪",
        oldPrice: "במקום 1,000 ₪",
      },
    ],
    packageNote: "* החבילות בתוקף ל-3 חודשים · ניתן להעברה וכמתנה 🎁",
  },
  {
    id: "touch-treatments",
    label: "טיפולי מגע · 60 דק׳",
    subtitle: "טיפולי פנים וגוף",
    icon: "heart",
    treatments: [
      {
        name: "עיסוי לימפתי – שיטת BLOSSOM",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "מגע רציף, עדין ועמוק שמכוון את הלימפה לניקוז – להפחתת היקפים ונפיחות.",
        benefits: [
          "לימפה + פילינג גוף – פילינג במלח בטכניקה לימפתית",
          "לימפה + דיטוקס חימר – עטיפת חימר לניקוי ולטיהור",
          "לימפה + מדרותרפיה – כלי עץ לעיצוב ולמיצוק הגוף",
          "לימפה + פרסותרפיה – לחץ אוויר עדין לניקוז ולקלילות",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "gold",
      },
      {
        name: "עיסוי לימפטי – פילינג גוף",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "פילינג גוף במלח בטכניקה לימפתית — לחידוש העור, להמרצת זרימת הלימפה ולתחושת קלילות ורעננות.",
        benefits: [
          "פילינג במלח להסרת תאי עור מתים וחידוש העור",
          "עידוד ניקוז לימפטי והפחתת נפיחות",
          "שיפור זרימת הדם ומרקם העור",
          "עור רך, חלק, זוהר ותחושת רעננות עמוקה",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "sage",
      },
      {
        name: "עיסוי לימפטי בלחץ מתון – פרסותרפיה",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "עיסוי לימפטי משולב בלחץ אוויר עדין ומבוקר המעודד ניקוז לימפטי, מפחית נפיחויות ובצקות ומעניק תחושת קלילות לגוף.",
        benefits: [
          "לחץ אוויר עדין ומבוקר להמרצת מערכת הלימפה",
          "הפחתת נפיחויות, בצקות ותחושת כבדות",
          "שיפור זרימת הדם וסיוע בניקוי רעלים טבעי",
          "הרפיה נעימה ותחושת קלילות מיידית",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "gold",
      },
      {
        name: "פיסול פנים",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "סקולפטור מסאז׳: עיצוב פנים, צוואר, דקולטה וקרקפת – ובסיום אפקט של הרמה, מתיחה וזוהר.",
        benefits: [
          "עיצוב פנים, צוואר, דקולטה וקרקפת",
          "אפקט טבעי של הרמה ומתיחה",
          "שיפור גמישות וזרימת הדם בעור",
          "מראה רענן, חיוני וזוהר",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "sage",
      },
      {
        name: "עיסוי קצוות",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "חיבור פנימי דרך המגע החיצוני — טכניקת מגע עדינה המתמקדת בארבעת אזורי הקצוות: פנים, ידיים, כפות רגליים וקרקפת.",
        benefits: [
          "טכניקות מגע עדינות ותנועות מעגליות",
          "רפלקסולוגיה ונקודות לחץ",
          "איזון מערכת העצבים והפחתת סטרס",
          "שיפור החיוניות והרוגע הכללי",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "gold",
      },
      {
        name: "מדרותרפיה – פיסול גוף",
        durationSummary: "60 דק׳",
        priceSummary: "500 ₪",
        description:
          "טיפול בכלי עץ אנטומיים ייעודיים לעיצוב ולמיצוק הגוף, המרצת מחזור הדם ושיפור מרקם העור.",
        benefits: [
          "כלי עץ לעיצוב ולמיצוק הגוף",
          "המרצת זרימת הדם והלימפה",
          "שיפור מרקם וגמישות העור",
          "הרפיית שרירים ושחרור מתחים",
        ],
        priceTiers: [{ duration: "60 דק׳", price: 500 }],
        accent: "sage",
      },
      {
        name: "עיסוי איורוודה – אביאנגה ושירודרה",
        durationSummary: "60 / 90 דק׳",
        priceSummary: "500 / 800 ₪",
        description:
          "טקס עיסוי הודי מסורתי המשלב משיחת שמן שומשום חמים (אביאנגה) וטפטוף שמן לעין השלישית (שירודרה) – לאיזון כל מערכות הגוף והנפש. ניתן לשלב עם ספא ראש בסיום הטיפול.",
        benefits: [
          "אביאנגה – משיחת שמן שומשום חמים להזנת הגוף והעור",
          "שירודרה – טפטוף שמן עדין לעין השלישית להרגעת התודעה",
          "איזון עמוק של כל מערכות הגוף והנפש",
          "אפשרות לשילוב ספא ראש מפנק בסיום הטיפול",
        ],
        priceTiers: [
          { duration: "60 דק׳ · ללא ספא ראש", price: 500 },
          { duration: "90 דק׳ · עם ספא ראש בסיום", price: 800 },
        ],
        accent: "gold",
      },
    ],
    packages: [
      {
        title: "טיפולי גוף · 5 טיפולים",
        duration: "60 דק׳",
        price: "2,000 ₪",
        oldPrice: "במקום 2,500 ₪",
      },
    ],
    packageNote:
      "* החבילה בתוקף ל-3 חודשים · ניתן לבחור בין הטיפולים · ניתן להעברה וכמתנה 🎁",
  },
  {
    id: "fir-heat-pressure",
    label: "טיפולי חום FIR ולחץ",
    subtitle: "היפרתרמיה — לכאבי שריר ושלד, לשחרור פאסיה ולימפה",
    icon: "sun",
    treatments: [
      {
        name: "טיפול בחום אונטסו ONETSU",
        priceSummary: "350 ₪",
        description:
          "חום אינפרא אדום רחוק בעיסוי ממוקד, לשחרור שרירים ופאסיה.",
        benefits: [
          "חום אינפרא אדום רחוק (FIR) בעיסוי ממוקד",
          "שחרור שרירים ופאסיה",
          "הקלה על כאבי שריר ושלד",
          "תמיכה בזרימת הדם והלימפה",
        ],
        priceTiers: [{ price: 350 }],
        accent: "gold",
      },
      {
        name: "סאונה אינפרא אדומה",
        priceSummary: "150 ₪",
        description:
          "חום עמוק ומרגיע לגוף כולו בטכנולוגיית אינפרא-אדום רחוק (FIR).",
        benefits: [
          "חום עמוק ומרגיע לגוף כולו",
          "תמיכה בניקוי רעלים טבעי",
          "הרפיית שרירים והפגת עייפות",
          "שיפור איכות השינה והחיוניות",
        ],
        priceTiers: [{ price: 150 }],
        accent: "sage",
      },
      {
        name: "סאונה אינפרא אדומה עם בוץ",
        priceSummary: "200 ₪",
        description:
          "חום עמוק ומרגיע לגוף כולו בשילוב טיפול בוץ עשיר במינרלים לניקוי, הזנה וטיהור.",
        benefits: [
          "העשרת העור במינרלים טבעיים",
          "העמקת תהליך הניקוי והטיהור",
          "הרפיה מוגברת של השרירים והמפרקים",
          "עור רך, חלק וקורן",
        ],
        priceTiers: [{ price: 200 }],
        accent: "gold",
      },
    ],
    packages: [
      {
        title: "סאונת אינפרא · 10 כניסות",
        duration: "עד 30 דק׳",
        price: "1,200 ₪",
        oldPrice: "במקום 1,500 ₪",
      },
      {
        title: "פרסותרפיה · 10 טיפולים",
        duration: "30 דק׳",
        price: "2,000 ₪",
        oldPrice: "במקום 2,500 ₪",
      },
    ],
    packageNote: "* החבילות בתוקף ל-3 חודשים · לא ניתנות להעברה",
  },
];

const CategoryIcon = ({ type }: { type: "flower" | "heart" | "sun" }) => {
  if (type === "flower") return <Flower2 className="w-5 h-5" />;
  if (type === "heart") return <Heart className="w-5 h-5" />;
  return <Sun className="w-5 h-5" />;
};

const TreatmentCard = ({
  treatment,
  index,
  onOpenPresentation,
}: {
  treatment: Treatment;
  index: number;
  onOpenPresentation: (name: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasPresentation = hasTreatmentPresentation(treatment.name);
  const accentBorder =
    treatment.accent === "gold" ? "border-gold/30" : "border-sage/30";
  const accentBg =
    treatment.accent === "gold" ? "bg-gold-light/40" : "bg-sage-light/40";

  return (
    <motion.div
      className={`rounded-2xl border ${accentBorder} ${accentBg} overflow-hidden`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <div
        role="button"
        tabIndex={0}
        className="w-full text-right p-5 flex items-center justify-between gap-4 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h4 className="text-lg md:text-xl font-bold text-foreground">
              {treatment.name}
            </h4>
            {treatment.durationSummary && (
              <span className="text-sm text-muted-foreground font-medium">
                {treatment.durationSummary}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {treatment.description}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <span
            className="text-lg md:text-xl font-bold text-secondary whitespace-nowrap"
            dir="rtl"
          >
            {treatment.priceSummary}
          </span>
          {hasPresentation && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary hover:text-primary/80 px-2"
              aria-label={`צפייה במצגת על ${treatment.name}`}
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
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-border/40 pt-4">
              {treatment.benefits.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    עם מה יוצאים מהטיפול
                  </h5>
                  <ul className="grid sm:grid-cols-2 gap-1.5">
                    {treatment.benefits.map((b) => (
                      <li
                        key={b}
                        className="text-sm text-muted-foreground flex items-start gap-1.5"
                      >
                        <span className="text-primary mt-0.5">✦</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {treatment.priceTiers.length > 0 && (
                <div>
                  <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    משך ומחיר
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {treatment.priceTiers.map((tier, idx) => (
                      <div
                        key={tier.duration ?? idx}
                        className="bg-background rounded-xl px-4 py-2.5 text-center border border-border min-w-[100px]"
                      >
                        {tier.duration && (
                          <div className="text-xs text-muted-foreground">
                            {tier.duration}
                          </div>
                        )}
                        <div className="text-lg font-bold text-foreground">
                          {tier.price} ₪
                        </div>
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

const PackageRow = ({
  pkg,
  delay,
}: {
  pkg: TreatmentPackage;
  delay: number;
}) => (
  <motion.div
    className="rounded-2xl border-2 border-secondary/35 bg-gradient-to-l from-gold-light/80 via-gold-light/55 to-background px-5 py-4 flex items-center justify-between gap-4 shadow-sm"
    initial={{ opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4, delay }}
  >
    <div className="flex items-center gap-2.5 flex-wrap">
      <span className="text-primary font-bold text-base">✦</span>
      <span className="text-base md:text-lg font-bold text-foreground">
        {pkg.title}
      </span>
      <span className="text-sm text-muted-foreground font-medium">
        {pkg.duration}
      </span>
    </div>
    <div className="text-left flex-shrink-0">
      <div className="text-lg md:text-xl font-bold text-primary whitespace-nowrap">
        {pkg.price}
      </div>
      <div className="text-xs text-muted-foreground line-through whitespace-nowrap">
        {pkg.oldPrice}
      </div>
    </div>
  </motion.div>
);

const TreatmentMenu = () => {
  const [selectedPresentation, setSelectedPresentation] = useState<
    string | null
  >(null);

  const handleOpenPresentation = (treatmentName: string) => {
    setSelectedPresentation(treatmentName);
  };

  const handleClosePresentation = () => {
    setSelectedPresentation(null);
  };

  return (
    <section id="treatments" className="py-14 md:py-20 bg-background" dir="rtl">
      <TreatmentDetailModal
        isOpen={!!selectedPresentation}
        onClose={handleClosePresentation}
        presentation={
          selectedPresentation
            ? getTreatmentPresentation(selectedPresentation)
            : null
        }
      />

      <div className="max-w-4xl mx-auto px-6">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-base md:text-lg font-semibold text-secondary mb-1">
            הזמן שלך לפרוח
          </p>
          <h2 className="text-3xl md:text-5xl font-heebo font-bold text-primary mb-3">
            תפריט טיפולים
          </h2>
          <p className="text-lg md:text-xl text-secondary font-medium mb-2">
            מרחב בוטיק אינטימי ושקט לטיפולי מגע, ספא וחום
          </p>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
            כל טיפול מותאם אישית. לחצו על כל טיפול לפרטים נוספים.
          </p>
        </motion.div>

        <div className="space-y-12">
          {treatmentCategories.map((category, catIdx) => (
            <div key={category.id} className="space-y-4">
              {/* Category Pill Header */}
              <div className="space-y-1.5">
                <motion.div
                  className="inline-flex items-center gap-2.5 bg-gradient-to-l from-primary to-secondary text-primary-foreground px-6 py-2.5 rounded-full shadow-md"
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <CategoryIcon type={category.icon} />
                  <h3 className="text-lg md:text-xl font-bold">{category.label}</h3>
                </motion.div>
                {category.subtitle && (
                  <p className="text-sm md:text-base text-muted-foreground pr-2">
                    {category.subtitle}
                  </p>
                )}
              </div>

              {/* Treatments */}
              <div className="grid gap-3.5">
                {category.treatments.map((treatment, i) => (
                  <TreatmentCard
                    key={treatment.name}
                    treatment={treatment}
                    index={i}
                    onOpenPresentation={handleOpenPresentation}
                  />
                ))}
              </div>

              {/* Category Packages */}
              {category.packages.length > 0 && (
                <div
                  id={catIdx === 0 ? "treatment-series" : undefined}
                  className="pt-2 space-y-2.5"
                >
                  {category.packages.map((pkg, pkgIdx) => (
                    <PackageRow
                      key={pkg.title}
                      pkg={pkg}
                      delay={pkgIdx * 0.08}
                    />
                  ))}
                  <p className="text-xs md:text-sm text-muted-foreground pr-2 pt-1">
                    {category.packageNote}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom WhatsApp & Address Bar */}
        <motion.div
          className="mt-12 text-center space-y-3"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <a
            href="https://wa.me/972527295559"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-primary text-primary-foreground border-2 border-secondary/50 px-8 py-3.5 rounded-full text-lg font-bold shadow-lg hover:bg-primary/90 transition-all hover:scale-[1.02]"
          >
            <MessageCircle className="w-5 h-5" />
            <span>לתיאום: WhatsApp · 052-729-5559</span>
          </a>
          <div className="flex items-center justify-center gap-1.5 text-sm md:text-base text-muted-foreground font-medium">
            <MapPin className="w-4 h-4 text-primary" />
            <span>אשוח 30, כפר יונה</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TreatmentMenu;
