import { TreatmentPresentation } from "@/components/TreatmentDetailModal";
import nlpImg from "@/assets/nlp-infographic.jpeg";
import leadHealingImg from "@/assets/lead-healing-infographic.jpeg";
import inversionTableImg from "@/assets/inversion-table-infographic.jpeg";
import singingBowlsImg from "@/assets/singing-bowls-infographic.jpeg";
import bojaImg from "@/assets/boja-infographic.jpeg";
import soundHealingImg from "@/assets/sound-healing-infographic.jpeg";
import headSpaImg1 from "@/assets/head-spa-infographic-1.png";
import headSpaImg2 from "@/assets/head-spa-infographic-2.png";
import headSpaImg3 from "@/assets/head-spa-infographic-3.png";
import headSpaImg4 from "@/assets/head-spa-infographic-4.png";
import geriatricImg from "@/assets/geriatric-infographic.jpeg";
import sculptorMassageImg from "@/assets/sculptor-massage-infographic.jpeg";
import cuppingImg from "@/assets/cupping-infographic.jpeg";
import longevityImg from "@/assets/longevity-infographic.jpeg";
import aromatouchImg from "@/assets/aromatouch-infographic.jpeg";
import herbalBallImg1 from "@/assets/herbal-ball-infographic-1.png";
import herbalBallImg2 from "@/assets/herbal-ball-infographic-2.png";
import herbalBallImg3 from "@/assets/herbal-ball-infographic-3.png";
import extremitiesMassageImg from "@/assets/extremities-massage-infographic.jpeg";
import breathingImg from "@/assets/breathing-infographic.jpeg";
import cosmeticAcupunctureImg from "@/assets/cosmetic-acupuncture-infographic.jpeg";

// Treatment presentations data
export const treatmentPresentations: Record<string, TreatmentPresentation> = {
  "אבחון ״רנטגן לנפש״ וטארוט": {
    id: "tarot",
    name: "אבחון ״רנטגן לנפש״ וטארוט",
    slides: [
      {
        type: "image",
        src: leadHealingImg,
      },
      {
        type: "text",
        title: "אבחון אינטואיטיבי עמוק",
        content: `הכלים האבחוניים שלי משמשים כ״רנטגן לנפש״ - חושפים את מה שמתחת לפני השטח.

באמצעות קלפי טארוט ואבחון אינטואיטיבי, אני מסייעת לחשוף דפוסים, חסמים והזדמנויות שאולי לא ראיתם.

זוהי הזדמנות לקבל בהירות ותובנות עמוקות על המצב הנוכחי ועל הכיוון הנכון עבורכם.`,
      },
    ],
  },
  "עיסוי לימפתי – שיטת BLOSSOM": {
    id: "blossom-lymphatic",
    name: "עיסוי לימפתי – שיטת BLOSSOM",
    slides: [
      {
        type: "image",
        src: bojaImg,
      },
      {
        type: "text",
        title: "יתרונות הטיפול",
        content: `✦ ניקוז רעלים מהגוף בצורה טבעית
✦ הפחתה משמעותית של נפיחויות ובצקות
✦ חיזוק המערכת החיסונית
✦ שיפור מחזור הדם והלימפה
✦ הרגעת מערכת העצבים
✦ הקלה בכאבי שרירים ומפרקים`,
      },
    ],
  },
  "עיסוי לימפטי בהזרמה ידנית (שיטת בויה)": {
    id: "bowen",
    name: "שיטת בויה - עיסוי לימפטי בהזרמה ידנית",
    slides: [
      {
        type: "image",
        src: bojaImg,
      },
      {
        type: "text",
        title: "מהי שיטת בויה?",
        content: `שיטת בויה היא טכניקת עיסוי עדינה ומדויקת שפותחה באוסטרליה על ידי טום בויה.

השיטה מתמקדת במערכת הלימפה - מערכת הניקוז הטבעית של הגוף.

באמצעות תנועות עדינות וממוקדות, הטיפול מעודד את זרימת הלימפה, מסייע בסילוק רעלים ומחזק את המערכת החיסונית.`,
      },
      {
        type: "text",
        title: "יתרונות הטיפול",
        content: `✦ ניקוז רעלים מהגוף בצורה טבעית
✦ הפחתה משמעותית של נפיחויות ובצקות
✦ חיזוק המערכת החיסונית
✦ שיפור מחזור הדם והלימפה
✦ הרגעת מערכת העצבים
✦ הקלה בכאבי שרירים ומפרקים`,
      },
      {
        type: "text",
        title: "מתאים במיוחד ל...",
        content: `• נפיחות כרונית או בצקות
• לאחר ניתוחים (לזירוז ההחלמה)
• עייפות כרונית
• מתח ולחץ מתמשכים
• חיזוק המערכת החיסונית
• שיפור מראה העור`,
      },
    ],
  },
  "טיפול מיטת היפוך (Inversion Table)": {
    id: "inversion-table",
    name: "טיפול במיטת היפוך - המדריך המקצועי להפחתת עומסים",
    slides: [
      {
        type: "image",
        src: inversionTableImg,
      },
    ],
  },
  "סאונד הילינג קבוצתי": {
    id: "sound-healing",
    name: "צליל: התדר שמעצב את המציאות",
    slides: [
      {
        type: "image",
        src: soundHealingImg,
      },
    ],
  },
  "טיפול בקערות טיבטיות וקולנים": {
    id: "singing-bowls",
    name: "מדיטציית קערות טיבטיות: המדריך לרוגע עמוק ואיזון",
    slides: [
      {
        type: "image",
        src: singingBowlsImg,
      },
    ],
  },
  "ספא ראש יפני": {
    id: "head-spa",
    name: "ספא ראש יפני - חוויה מרגיעה עמוקה",
    slides: [
      {
        type: "image",
        src: headSpaImg1,
      },
      {
        type: "image",
        src: headSpaImg2,
      },
      {
        type: "image",
        src: headSpaImg3,
      },
      {
        type: "image",
        src: headSpaImg4,
      },
    ],
  },
  "ליווי רפואי מקצועי": {
    id: "geriatric",
    name: "ליווי בגיל השלישי - הערכה גריאטרית אינטגרטיבית",
    slides: [
      {
        type: "image",
        src: geriatricImg,
      },
      {
        type: "text",
        title: "ליווי מקצועי בגיל השלישי",
        content: `כאחות מוסמכת עם ניסיון רב בגריאטריה, אני מציעה מודל טיפולי אינטגרטיבי ייחודי.

הגישה שלי משלבת הערכה רפואית מקיפה עם ראייה הוליסטית של האדם כולו - גוף, נפש ורוח.

המטרה: לשפר את איכות החיים, לשמור על עצמאות ולתת כלים להזדקנות מיטבית.`,
      },
      {
        type: "text",
        title: "מה כוללת ההערכה?",
        content: `✦ הערכה תפקודית מקיפה
✦ בדיקת מצב קוגניטיבי
✦ סקירת תרופות ואינטראקציות
✦ הערכת סיכון נפילות
✦ בדיקת מצב תזונתי
✦ תמיכה רגשית ומשפחתית`,
      },
      {
        type: "text",
        title: "למי מיועד השירות?",
        content: `• מבוגרים המעוניינים בהערכה מקיפה של מצבם
• בני משפחה המחפשים ליווי מקצועי להורים מבוגרים
• מי שעבר אירוע בריאותי ומחפש תוכנית שיקום
• מי שמעוניין בייעוץ לגבי הזדקנות מיטבית`,
      },
    ],
  },
  "פיסול פנים": {
    id: "face-sculpting",
    name: "פיסול פנים טבעי",
    slides: [
      {
        type: "image",
        src: sculptorMassageImg,
      },
    ],
  },
  "Sculptural Massage": {
    id: "sculptor-massage",
    name: "Sculptural Massage - פיסול פנים טבעי",
    slides: [
      {
        type: "image",
        src: sculptorMassageImg,
      },
    ],
  },
  "כוסות רוח וטייפינג": {
    id: "cupping",
    name: "טיפול בכוסות רוח: אנרגיה של ריפוי עתיק",
    slides: [
      {
        type: "image",
        src: cuppingImg,
      },
    ],
  },
  "Longevity Consulting": {
    id: "longevity",
    name: "עולם הלונגיביטי: המדריך המלא להארכת תוחלת החיים הבריאה",
    slides: [
      {
        type: "image",
        src: longevityImg,
      },
    ],
  },
  "AromaTouch dōTERRA": {
    id: "aromatouch",
    name: "מגע, ריח ואיזון: הכוח של טכניקת AromaTouch",
    slides: [
      {
        type: "image",
        src: aromatouchImg,
      },
    ],
  },
  "טיפולים משלימים": {
    id: "herbal-ball",
    name: "טיפול ב-Herbal Ball - מדריך מקצועי",
    slides: [
      {
        type: "image",
        src: herbalBallImg1,
      },
      {
        type: "image",
        src: herbalBallImg2,
      },
      {
        type: "image",
        src: herbalBallImg3,
      },
    ],
  },
  "עיסוי קצוות": {
    id: "extremities-massage",
    name: "עיסוי קצוות: חיבור פנימי דרך המגע החיצוני",
    slides: [
      {
        type: "image",
        src: extremitiesMassageImg,
      },
    ],
  },
  "NLP ואימון אינטגרטיבי": {
    id: "nlp",
    name: "NLP ואימון אינטגרטיבי - התיישרות עם הזרימה",
    slides: [
      {
        type: "image",
        src: nlpImg,
      },
    ],
  },
  "נשימה מודעת מדיטטיבית": {
    id: "breathing",
    name: "נשימה מודעת: המפתח הטבעי שלך לשקט ולריפוי",
    slides: [
      {
        type: "image",
        src: breathingImg,
      },
    ],
  },
  "דיקור קוסמטי אנטי איג׳ינג-אקופונקטורה": {
    id: "cosmetic-acupuncture",
    name: "דיקור קוסמטי: יופי טבעי ובריאות מהשורש",
    slides: [
      {
        type: "image",
        src: cosmeticAcupunctureImg,
      },
    ],
  },
};

// Helper function to check if a treatment has a presentation
export const hasTreatmentPresentation = (treatmentName: string): boolean => {
  return treatmentName in treatmentPresentations;
};

// Get presentation for a treatment
export const getTreatmentPresentation = (treatmentName: string): TreatmentPresentation | null => {
  return treatmentPresentations[treatmentName] || null;
};
