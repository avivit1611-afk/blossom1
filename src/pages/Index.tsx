import { Heart, Sparkles, Brain, Activity } from "lucide-react";
import HeroSection from "@/components/HeroSection";
import AboutClinic from "@/components/AboutClinic";
import TreatmentCategory from "@/components/TreatmentCategory";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

const treatmentCategories = [
  {
    title: "טיפולי גוף וסאונד הילינג",
    subtitle: "שילוב של מגע וצליל להפגת מתחים ואיזון המערכות",
    icon: <Heart className="w-7 h-7 text-primary" />,
    accent: "gold" as const,
    treatments: [
      {
        name: "עיסוי לימפטי בהזרמה ידנית (שיטת בויה)",
        description: "סיוע בניקוז רעלים והפחתת נפיחויות באמצעות מגע עדין וממוקד.",
      },
      {
        name: "טיפול בקערות טיבטיות וקולנים",
        description: "ריפוי בתדרים שחודרים לעומק הרקמות ומאזנים את מרכזי האנרגיה.",
      },
      {
        name: "כוסות רוח וטייפינג",
        description: "טיפול בכאב ושיפור זרימת הדם בשיטות מסורתיות מוכחות.",
      },
      {
        name: "AromaTouch dōTERRA",
        description: "טכניקת מגע ייחודית המשלבת שמנים אתריים טהורים לאיזון הגוף והנפש.",
      },
    ],
  },
  {
    title: "אסתטיקה הוליסטית",
    subtitle: "טיפולים שמשלבים יופי עם בריאות עמוקה",
    icon: <Sparkles className="w-7 h-7 text-secondary" />,
    accent: "sage" as const,
    treatments: [
      {
        name: "ספא ראש יפני",
        description: "חוויה מרגיעה עמוקה ושחרור לחצים דרך עיסוי ממוקד בקרקפת.",
      },
      {
        name: "סקיולפטור מסאז׳ (Sculptural Massage)",
        description: "פיסול פנים טבעי וחיזוק שרירי הפנים במגע עמוק ומדויק.",
      },
    ],
  },
  {
    title: "ליווי תודעתי ורוחני",
    subtitle: "כלים לאבחון וטיפול בשורש הרגשי והאנרגטי",
    icon: <Brain className="w-7 h-7 text-primary" />,
    accent: "gold" as const,
    treatments: [
      {
        name: "NLP ואימון אינטגרטיבי",
        description: "שינוי דפוסי חשיבה מגבילים וקידום תהליכי צמיחה אישית.",
      },
      {
        name: 'אבחון "רנטגן לנפש" וטארוט',
        description: "קבלת תובנות עמוקות ודיוק הדרך באמצעות כלי אבחון ייחודיים.",
      },
      {
        name: "שחרור חסמים בעופרת",
        description: "טכניקה מסורתית לניקוי אנרגיות כבדות ועין הרע.",
      },
      {
        name: "אבחון וטיפול מרחוק",
        description: "פתרונות נגישים לכל מי שלא נמצא פיזית בקליניקה — אותה איכות, מכל מקום.",
      },
    ],
  },
  {
    title: "מומחיות קלינית ו-Longevity",
    subtitle: "הערך המוסף של ניסיון רפואי עשיר",
    icon: <Activity className="w-7 h-7 text-secondary" />,
    accent: "sage" as const,
    treatments: [
      {
        name: "ליווי רפואי מקצועי",
        description: "ייעוץ מבוסס ידע קליני רחב של אחות מומחית עם שנים של ניסיון.",
      },
      {
        name: "Longevity Consulting",
        description: "ייעוץ לבריאות ארוכת טווח והזדקנות מיטבית (Optimal Aging).",
      },
    ],
  },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <AboutClinic />
      <div id="treatments">
        {treatmentCategories.map((cat, i) => (
          <TreatmentCategory key={cat.title} {...cat} index={i} />
        ))}
      </div>
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
