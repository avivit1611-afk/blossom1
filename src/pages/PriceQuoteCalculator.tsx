import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Loader2,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { db, APPOINTMENTS_COLLECTION } from "@/lib/firebase";
import {
  getSubmittedQuote,
  markQuoteSubmitted,
  type SubmittedQuoteRecord,
} from "@/lib/quoteGate";
import { openHealthDeclarationChoiceModal } from "@/components/HealthDeclarationChoiceModal";

const PHONE = "972527295559";

interface PromoConfig {
  id: "jan" | "two";
  code: string;
  off: number;
  month?: string;
  title: string;
  desc: string;
  line: string;
}

const JAN_PROMO: PromoConfig = {
  id: "jan",
  code: "ZUGI100",
  off: 100,
  month: "2027-01",
  title: "100 ₪ הנחה לטיפול זוגי בינואר",
  desc: "הנחה אחת לזוג, כשכל אחד בוחר טיפול יחיד של 60 דקות בינואר 2027. סאונה, קיצ׳י ופרסותרפיה במחיר מלא. אין כפל מבצעים, והקוד לא חל על סדרות.",
  line: "הנחה על טיפולי 60 דק׳ בינואר 2027",
};

const TWO_PROMO: PromoConfig = {
  id: "two",
  code: "BLOSSOM50",
  off: 50,
  title: "50 ₪ הנחה על הטיפול השני",
  desc: "מזמינים שני טיפולים יחידים של 60 דקות, והשני מקבל 50 ₪ הנחה. סאונה, קיצ׳י ופרסותרפיה במחיר מלא. אין כפל מבצעים, והקוד לא חל על סדרות.",
  line: "הנחה על הטיפול השני",
};

// [label, price, sessionsCount, singlePriceForComparison]
type OptionTuple = [string, number, number, number];
// [id, name, desc, options]
type TreatmentTuple = [string, string, string, OptionTuple[]];
// [categoryTitle, treatments]
type MenuSection = [string, TreatmentTuple[]];

const one = (p: number, t = "טיפול יחיד"): OptionTuple => [t, p, 1, p];
const five = (p: number, s: number, m = 60): OptionTuple => [`סדרה של 5 · ${m} דק׳`, p, 5, s];
const bodyOpts: OptionTuple[] = [one(500, "טיפול יחיד · 60 דק׳"), five(2000, 500)];

const MENU: MenuSection[] = [
  [
    "טיפולי גוף",
    [
      ["lymph", "עיסוי לימפתי בשיטת BLOSSOM", "מגע עדין ומדויק לאורך מסלולי הלימפה", bodyOpts],
      [
        "scrub",
        "עיסוי לימפתי עם פילינג גוף",
        "פילינג מלח בטכניקה לימפתית, לחידוש העור ולתחושת קלילות",
        bodyOpts,
      ],
      ["madero", "מדרותרפיה", "עיסוי ופיסול גוף בכלי עץ", bodyOpts],
      ["edges", "עיסוי קצוות", "מגע ממוקד בקצוות הגוף", bodyOpts],
      [
        "ayur",
        "עיסוי איורוודה",
        "מריחת שמן שומשום חמים על הגוף והזלפת שמן על העין השלישית",
        [
          one(500, "טיפול יחיד · 60 דק׳"),
          one(800, "טיפול יחיד · 90 דק׳, כולל חפיפת ספא ראש"),
          five(2000, 500),
        ],
      ],
      [
        "presso",
        "פרסותרפיה",
        "עיסוי לימפתי בלחץ מתון וקצבי",
        [one(250, "טיפול יחיד · 30 דק׳"), ["סדרה של 10 · 30 דק׳", 2000, 10, 250]],
      ],
    ],
  ],
  [
    "ראש, פנים וחושים",
    [
      [
        "head",
        "ספא ראש יפני",
        "טיפול אנטי־סטרס שמתמקד בקרקפת",
        [one(450, "טיפול יחיד · 60 דק׳"), one(550, "טיפול יחיד · 90 דק׳"), five(2000, 450)],
      ],
      ["face", "פיסול פנים", "Sculptor Massage, פיסול פנים עמוק", bodyOpts],
      [
        "kitchy",
        "קיצ׳י",
        "מגע מלטף במרקמים, עם תדרי אור, צליל וארומתרפיה",
        [one(200, "טיפול יחיד · 30 דק׳"), one(300, "טיפול יחיד · 45 דק׳"), five(750, 200, 30)],
      ],
    ],
  ],
  [
    "חום וסאונה",
    [
      ["onetsu", "אונטסו", "שעה של שקט לחימום הנקודות הקרות של הגוף", [one(350, "טיפול יחיד · 60 דק׳")]],
      [
        "sauna",
        "סאונה אינפרא־אדומה",
        "חום נעים ושקט אמיתי",
        [one(150, "כניסה יחידה"), ["סדרה של 10 כניסות", 1200, 10, 150]],
      ],
      ["mud", "סאונה אינפרא־אדומה עם בוץ", "חום נעים עם מריחת בוץ מינרלי", [one(200, "כניסה יחידה")]],
    ],
  ],
];

const TREATMENTS_MAP: Record<string, TreatmentTuple> = Object.fromEntries(
  MENU.flatMap(([, list]) => list).map((t) => [t[0], t])
);

const HEBREW_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

const formatNis = (n: number) => `${n.toLocaleString("en-US")}\u00a0₪`;

const getTodayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
};

const getActivePromo = (): PromoConfig => {
  const d = new Date();
  const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return ym <= (JAN_PROMO.month ?? "") ? JAN_PROMO : TWO_PROMO;
};

interface SelectedLine {
  id: string;
  name: string;
  option: OptionTuple;
  qty: number;
  price: number;
}

const PriceQuoteCalculator = () => {
  const activePromo = useMemo(() => getActivePromo(), []);
  const isJanPromo = activePromo.id === "jan";
  const todayIso = useMemo(() => getTodayIso(), []);

  // Selection state
  const [duo, setDuo] = useState(false);
  const [who, setWho] = useState<0 | 1>(0);
  const [sel, setSel] = useState<[Record<string, number>, Record<string, number>]>([{}, {}]);
  const [qty, setQty] = useState<[Record<string, number>, Record<string, number>]>([{}, {}]);

  // Client fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [name2, setName2] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [naturalOnly, setNaturalOnly] = useState(false);
  const [promoCode, setPromoCode] = useState("");

  // UI & submission state
  const [copyMsg, setCopyMsg] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<SubmittedQuoteRecord | null>(() =>
    getSubmittedQuote()
  );

  const unlockedBannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "מחשבון הצעת מחיר · BLOSSOM";
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const people: (0 | 1)[] = duo ? [0, 1] : [0];

  const getPersonItems = (personIdx: 0 | 1): SelectedLine[] => {
    return Object.entries(sel[personIdx])
      .filter(([id, optIdx]) => Boolean(TREATMENTS_MAP[id]?.[3]?.[optIdx]))
      .map(([id, optIdx]) => {
        const treatment = TREATMENTS_MAP[id];
        const option = treatment[3][optIdx];
        const count = option[2] > 1 ? 1 : qty[personIdx][id] || 1;
        return {
          id,
          name: treatment[1],
          option,
          qty: count,
          price: option[1] * count,
        };
      });
  };

  const itemsByPerson: [SelectedLine[], SelectedLine[]] = [getPersonItems(0), getPersonItems(1)];
  const allItems = duo ? [...itemsByPerson[0], ...itemsByPerson[1]] : itemsByPerson[0];

  const countItems = (lines: SelectedLine[]) => lines.reduce((sum, x) => sum + x.qty, 0);
  const totalCount = countItems(allItems);
  const subtotal = allItems.reduce((sum, x) => sum + x.price, 0);
  const seriesSavings = allItems.reduce(
    (sum, x) => sum + (x.option[2] * x.option[3] - x.option[1]),
    0
  );

  const count60MinSingles = (personIdx: 0 | 1) =>
    countItems(
      itemsByPerson[personIdx].filter(
        (x) => x.option[2] === 1 && x.option[0].includes("60 דק׳")
      )
    );

  // '' = no code, 'ok' = applied, otherwise Hebrew guidance string
  const promoStatus = useMemo(() => {
    const c = promoCode.trim().toUpperCase();
    if (!c || (isJanPromo && !duo)) return "";
    if (c !== activePromo.code) {
      if (c === JAN_PROMO.code) {
        return `מבצע ינואר הסתיים. הקוד הפעיל עכשיו הוא ${TWO_PROMO.code}.`;
      }
      if (c === TWO_PROMO.code) {
        return "הקוד הזה יתחיל ב-1 בפברואר 2027.";
      }
      return "הקוד לא מוכר. כדאי לבדוק את ההקלדה.";
    }
    if (allItems.some((x) => x.option[2] > 1)) {
      return "אין כפל מבצעים: הקוד לא חל על הזמנה שיש בה סדרה.";
    }
    if (!isJanPromo) {
      return people.some((w) => count60MinSingles(w) > 1)
        ? "ok"
        : "הקוד הוזן. ההנחה תרד כשבוחרים שני טיפולים יחידים של 60 דקות.";
    }
    if (date && !date.startsWith(JAN_PROMO.month!)) {
      return "הקוד חל רק על טיפול בינואר 2027. אפשר לבחור תאריך אחר.";
    }
    return [0, 1].every((w) => count60MinSingles(w as 0 | 1) > 0)
      ? "ok"
      : "הקוד הוזן. ההנחה תרד כשכל אחד מכם יבחר טיפול יחיד של 60 דקות.";
  }, [promoCode, isJanPromo, duo, activePromo.code, allItems, date, itemsByPerson]);

  const discountApplied = promoStatus === "ok";
  const finalTotal = subtotal - (discountApplied ? activePromo.off : 0);

  const personLabel = (w: 0 | 1) => {
    const val = (w === 0 ? name : name2).trim();
    return val || (w === 0 ? "אדם ראשון" : "אדם שני");
  };

  const formattedWhen = useMemo(() => {
    let r = "";
    if (date) {
      const [y, m, d] = date.split("-").map(Number);
      if (y && m && d) {
        const dayName = HEBREW_DAYS[new Date(y, m - 1, d).getDay()];
        r = `יום ${dayName}, ${d}/${m}/${y}`;
      }
    }
    if (time) {
      r += `${r ? ", " : ""}שעה ${time}`;
    }
    return r;
  }, [date, time]);

  const summaryText = useMemo(() => {
    const lines: string[] = [
      "שלום אביבית 🌸",
      `בניתי הצעת מחיר במחשבון BLOSSOM${duo ? " לטיפול זוגי" : ""}:`,
    ];
    for (const w of people) {
      if (duo) lines.push("", `${personLabel(w)}:`);
      const pItems = itemsByPerson[w];
      if (pItems.length) {
        pItems.forEach((x) => {
          lines.push(`• ${x.name}, ${x.option[0]}${x.qty > 1 ? ` ×${x.qty}` : ""}: ${formatNis(x.price)}`);
        });
      } else {
        lines.push("• עוד לא נבחר טיפול");
      }
    }
    lines.push("");
    if (discountApplied) {
      lines.push(`לפני הנחה: ${formatNis(subtotal)}`);
      lines.push(`קוד ${activePromo.code}, ${activePromo.line}: ${formatNis(activePromo.off)}`);
    }
    lines.push(`סה״כ: ${formatNis(finalTotal)}`);
    if (!duo && name.trim()) lines.push(`שם: ${name.trim()}`);
    if (phone.trim()) lines.push(`טלפון: ${phone.trim()}`);
    if (formattedWhen) lines.push(`נוח לי: ${formattedWhen}`);
    if (naturalOnly) lines.push("בקשה מיוחדת: שימוש במוצרים טבעיים בלבד");
    lines.push("אשמח שנתאים ונקבע זמן");
    return lines.join("\n");
  }, [
    duo,
    people,
    itemsByPerson,
    discountApplied,
    subtotal,
    activePromo,
    finalTotal,
    name,
    phone,
    formattedWhen,
    naturalOnly,
    name2,
  ]);

  const promoStatusMessage =
    promoStatus === "ok"
      ? `הקוד הופעל: ${activePromo.off} ₪ הנחה${isJanPromo && !date ? ", לטיפול בינואר 2027" : ""}.`
      : promoStatus;

  const toggleOption = (treatmentId: string, optIdx: number) => {
    setSel((prev) => {
      const next: [Record<string, number>, Record<string, number>] = [{ ...prev[0] }, { ...prev[1] }];
      if (next[who][treatmentId] === optIdx) {
        delete next[who][treatmentId];
      } else {
        next[who][treatmentId] = optIdx;
      }
      return next;
    });
    setValidationError("");
  };

  const removeLine = (personIdx: 0 | 1, treatmentId: string) => {
    setSel((prev) => {
      const next: [Record<string, number>, Record<string, number>] = [{ ...prev[0] }, { ...prev[1] }];
      delete next[personIdx][treatmentId];
      return next;
    });
    setQty((prev) => {
      const next: [Record<string, number>, Record<string, number>] = [{ ...prev[0] }, { ...prev[1] }];
      delete next[personIdx][treatmentId];
      return next;
    });
  };

  const stepLineQty = (personIdx: 0 | 1, treatmentId: string, delta: number) => {
    setQty((prev) => {
      const next: [Record<string, number>, Record<string, number>] = [{ ...prev[0] }, { ...prev[1] }];
      const cur = next[personIdx][treatmentId] || 1;
      next[personIdx][treatmentId] = Math.min(9, Math.max(1, cur + delta));
      return next;
    });
  };

  const handleActivatePromoCode = () => {
    setPromoCode(activePromo.code);
    navigator.clipboard?.writeText(activePromo.code).catch(() => {});
    toast.success(`קוד ההנחה ${activePromo.code} הופעל!`);
  };

  const validateForSend = () => {
    if (totalCount === 0) {
      setValidationError("אנא בחרו לפחות טיפול אחד מהתפריט למעלה לפני השליחה.");
      return false;
    }
    if (!name.trim()) {
      setValidationError("אנא הזינו את השם המלא שלכם כדי לשלוח את הצעת המחיר לאביבית.");
      document.getElementById("quote-name")?.focus();
      return false;
    }
    if (phone.trim().length < 7) {
      setValidationError("אנא הזינו מספר טלפון תקין כדי שאביבית תוכל לחזור אליכם עם אישור תור.");
      document.getElementById("quote-phone")?.focus();
      return false;
    }
    setValidationError("");
    return true;
  };

  const saveQuoteAndUnlock = async (source: "whatsapp" | "website"): Promise<boolean> => {
    if (!validateForSend()) return false;

    const treatmentSummary = allItems
      .map((x) => `${x.name}${x.qty > 1 ? ` ×${x.qty}` : ""}`)
      .join(", ");

    setSubmitting(true);
    try {
      await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
        name: name.trim().slice(0, 100),
        phone: phone.trim().slice(0, 30),
        email: "",
        treatment: `[הצעת מחיר · ${finalTotal} ₪] ${treatmentSummary}`.slice(0, 150),
        preferredDate: date.trim().slice(0, 20),
        preferredTime: time.trim().slice(0, 30),
        message: summaryText.slice(0, 2000),
        source,
        status: "pending",
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to save price quote to Firebase:", err);
      // Still unlock if WhatsApp is being opened so patient isn't stuck
      if (source === "website") {
        toast.error("אירעה שגיאה בשמירת הצעת המחיר. נסו לשלוח בוואטסאפ.");
        setSubmitting(false);
        return false;
      }
    } finally {
      setSubmitting(false);
    }

    const record = markQuoteSubmitted({
      clientName: name.trim(),
      clientPhone: phone.trim(),
      totalNis: finalTotal,
      treatments: allItems.map((x) => x.name),
      summaryText,
    });
    setSubmittedQuote(record);
    toast.success("הצעת המחיר נשלחה לאביבית! כעת נפתחה האפשרות למלא הצהרת בריאות.");
    window.setTimeout(() => {
      unlockedBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    return true;
  };

  const handleSendWhatsApp = async () => {
    if (!validateForSend() || submitting) return;
    const waUrl = `https://wa.me/${PHONE}?text=${encodeURIComponent(summaryText)}`;
    // Open WhatsApp immediately from user gesture, while saving & unlocking in parallel
    window.open(waUrl, "_blank", "noopener,noreferrer");
    await saveQuoteAndUnlock("whatsapp");
  };

  const handleSendViaSiteOnly = async () => {
    if (submitting) return;
    await saveQuoteAndUnlock("website");
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopyMsg("הסיכום הועתק, אפשר להדביק בכל מקום.");
    } catch {
      setCopyMsg("ההעתקה לא הצליחה כאן. אפשר לשלוח בכפתור הוואטסאפ.");
    }
  };

  const handleCopyPageLink = async () => {
    const url = `${window.location.origin}/quote`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      toast.success("הקישור למחשבון הצעת המחיר הועתק!");
      window.setTimeout(() => setLinkCopied(false), 3000);
    } catch {
      toast.error("לא ניתן היה להעתיק את הקישור");
    }
  };

  const curSelection = sel[who];

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fbf5ef] text-[#2b2b2b] font-heebo text-[17px] leading-[1.5] overflow-x-clip pb-[115px]"
    >
      {/* Top nav bar */}
      <div className="sticky top-0 z-30 bg-[#fbf5ef]/95 backdrop-blur border-b border-[#dccfba]">
        <div className="max-w-[760px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f3d2b] hover:text-[#80602f] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לאתר BLOSSOM</span>
          </Link>
          <button
            type="button"
            onClick={handleCopyPageLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#dccfba] bg-white text-xs sm:text-sm font-medium text-[#1f3d2b] hover:border-[#80602f] transition-colors"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1f3d2b]" />
                <span>הקישור הועתק!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#80602f]" />
                <span>העתקת קישור למחשבון</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="max-w-[760px] mx-auto px-[18px]">
        <header className="flex items-center gap-4 pt-7 pb-[18px] border-b border-[#dccfba]">
          <img
            src="/blossom-seal.webp"
            alt="BLOSSOM"
            className="w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-full shrink-0 object-cover"
          />
          <div>
            <h1 className="font-frank font-bold text-[30px] sm:text-[38px] leading-[1.1] text-[#1f3d2b] m-0">
              הצעת מחיר לטיפולים
            </h1>
            <p className="text-[#80602f] text-[15px] sm:text-[16px] leading-[1.4] mt-1.5">
              Blossom | אביבית פדלון – רפואה אינטגרטיבית · כפר יונה
            </p>
          </div>
        </header>

        <p className="bg-[#f3d9d6] rounded-[12px] px-4 py-3.5 mt-[18px] text-[16px]">
          <b>שלב 1 בתהליך קביעת התור:</b> בוחרים טיפול יחיד או סדרה, רואים מיד את המחיר ושולחים
          לאביבית. מיד לאחר השליחה תיפתח עבורכם האפשרות למלא <b>הצהרת בריאות</b> (שלב 2), ורק לאחר
          מכן אביבית תשלח <b>אישור תור</b>.
        </p>
      </div>

      {/* Solo or Duo Mode */}
      <section className="max-w-[760px] mx-auto px-[18px] pt-8">
        <h2 className="font-bold text-[25px] leading-[1.2] text-[#1f3d2b] pb-2 border-b border-[#dccfba]">
          לבד או בזוג?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            aria-pressed={!duo}
            onClick={() => {
              setDuo(false);
              setWho(0);
            }}
            className={`border-2 rounded-[16px] p-3.5 text-right transition-colors cursor-pointer ${
              !duo
                ? "border-[#1f3d2b] bg-[#f8ebe6]"
                : "border-[#dccfba] bg-white hover:border-[#80602f]"
            }`}
          >
            <b className="block text-[21px] text-[#1f3d2b]">לבד</b>
            <span className="text-[#5c5349] text-[16px]">זמן שהוא רק שלך</span>
          </button>

          <button
            type="button"
            aria-pressed={duo}
            onClick={() => setDuo(true)}
            className={`border-2 rounded-[16px] p-3.5 text-right transition-colors cursor-pointer ${
              duo
                ? "border-[#1f3d2b] bg-[#f8ebe6]"
                : "border-[#dccfba] bg-white hover:border-[#80602f]"
            }`}
          >
            <b className="block text-[21px] text-[#1f3d2b]">בזוג</b>
            <span className="text-[#5c5349] text-[16px]">המחיר לשניים, וכל אחד בוחר טיפול</span>
            {isJanPromo && (
              <em className="block not-italic font-bold text-[#80602f] text-[15px] mt-1">
                בינואר: 100 ₪ הנחה על טיפולי 60 דק׳
              </em>
            )}
          </button>
        </div>

        {/* Promo box */}
        {(!isJanPromo || duo) && (
          <div className="mt-3.5 p-4 border-2 border-dashed border-[#80602f] rounded-[16px] bg-white">
            <b className="text-[20px] text-[#1f3d2b] block">{activePromo.title}</b>
            <p className="text-[#5c5349] text-[15px] mt-1 mb-3">{activePromo.desc}</p>
            <div className="flex flex-wrap gap-2.5 items-center">
              <code
                dir="ltr"
                className="font-bold text-[22px] tracking-[0.06em] select-all flex-1 text-[#1f3d2b]"
              >
                {activePromo.code}
              </code>
              <button
                type="button"
                onClick={handleActivatePromoCode}
                className="min-h-[48px] px-5 py-2 rounded-[28px] bg-[#1f3d2b] text-white font-bold text-[16px] cursor-pointer hover:opacity-95 transition-opacity"
              >
                הפעלת הקוד
              </button>
            </div>
            {promoStatusMessage && (
              <p role="status" className="mt-2 mb-0 font-bold text-[#80602f] text-[15px]">
                {promoStatusMessage}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Sticky Person Switcher for Duo */}
      {duo && (
        <div className="sticky top-[52px] z-20 bg-[#fbf5ef]/95 backdrop-blur py-2.5 mt-3.5 border-b border-[#dccfba]/60">
          <div className="max-w-[760px] mx-auto px-[18px] flex gap-2.5">
            {([0, 1] as const).map((idx) => (
              <button
                key={idx}
                type="button"
                aria-pressed={who === idx}
                onClick={() => setWho(idx)}
                className={`flex-1 min-h-[50px] rounded-[14px] border-2 border-[#1f3d2b] font-bold text-[16px] transition-colors cursor-pointer ${
                  who === idx ? "bg-[#1f3d2b] text-white" : "bg-white text-[#1f3d2b]"
                }`}
              >
                {personLabel(idx)} ({countItems(itemsByPerson[idx])})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Treatments Menu */}
      <main className="max-w-[760px] mx-auto px-[18px]">
        {MENU.map(([sectionTitle, treatments]) => (
          <section key={sectionTitle} className="pt-8">
            <h2 className="font-bold text-[25px] leading-[1.2] text-[#1f3d2b] pb-2 border-b border-[#dccfba]">
              {sectionTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {treatments.map(([id, title, desc, options]) => {
                const isCardSelected = id in curSelection;
                return (
                  <article
                    key={id}
                    className={`bg-[#f8ebe6] border-2 rounded-[20px] p-[18px] flex flex-col transition-colors ${
                      isCardSelected ? "border-[#1f3d2b]" : "border-transparent"
                    }`}
                  >
                    <h3 className="m-0 text-[22px] font-bold leading-[1.25] text-[#1f3d2b]">
                      {title}
                    </h3>
                    <p className="text-[#5c5349] text-[15px] mt-1 mb-3.5">{desc}</p>
                    <div className="mt-auto space-y-2">
                      {options.map(([optLabel, price, sessions, singlePrice], optIdx) => {
                        const pressed = curSelection[id] === optIdx;
                        return (
                          <button
                            key={optLabel}
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => toggleOption(id, optIdx)}
                            className={`grid grid-cols-[26px_1fr_auto] gap-x-2.5 gap-y-0.5 items-center w-full min-h-[54px] px-3 py-2 text-right rounded-[14px] border-[1.5px] transition-colors cursor-pointer ${
                              pressed
                                ? "bg-[#1f3d2b] border-[#1f3d2b] text-white"
                                : "bg-white border-[#dccfba] text-[#2b2b2b] hover:border-[#80602f]"
                            }`}
                          >
                            <span
                              className={`w-[24px] h-[24px] rounded-full border-2 flex items-center justify-center ${
                                pressed
                                  ? "border-white bg-white text-[#1f3d2b]"
                                  : "border-[#dccfba] bg-transparent"
                              }`}
                            >
                              {pressed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </span>
                            <span className="text-[15px] font-medium">{optLabel}</span>
                            <b className="text-[19px] whitespace-nowrap">{formatNis(price)}</b>
                            {sessions > 1 && (
                              <small
                                className={`col-start-2 col-span-2 text-[14px] font-medium ${
                                  pressed ? "text-white/90" : "text-[#80602f]"
                                }`}
                              >
                                כל טיפול {formatNis(price / sessions)} במקום{" "}
                                {formatNis(singlePrice)}
                              </small>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      {/* Summary & Send Section */}
      <section id="sum" className="border-t border-[#dccfba] mt-11 py-9">
        <div className="max-w-[760px] mx-auto px-[18px]">
          <h2 className="font-bold text-[25px] leading-[1.2] text-[#1f3d2b] pb-2 border-b border-[#dccfba]">
            הסיכום שלך
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-5 items-start">
            {/* Bill card */}
            <div className="bg-white rounded-[20px] p-5 border border-[#dccfba]/60 shadow-sm">
              <div>
                {people.map((w) => {
                  const list = itemsByPerson[w];
                  return (
                    <div key={w}>
                      {duo && (
                        <h4 className="mt-3 mb-1 text-[17px] font-bold text-[#1f3d2b]">
                          {personLabel(w)}
                        </h4>
                      )}
                      {list.length === 0 ? (
                        <p className="text-[#5c5349] text-[15px] m-0 py-2">
                          עוד לא נבחר טיפול. התפריט מחכה למעלה.
                        </p>
                      ) : (
                        list.map((line) => (
                          <div
                            key={`${w}-${line.id}`}
                            className="grid grid-cols-[1fr_auto_40px] gap-2 items-center border-b border-[#dccfba] py-2.5"
                          >
                            <div>
                              <div className="font-semibold text-[#1f3d2b]">{line.name}</div>
                              <span className="text-[#5c5349] text-[14px] block">
                                {line.option[0]}
                              </span>
                              {line.option[2] === 1 && (
                                <div className="flex items-center gap-2 mt-1.5">
                                  <button
                                    type="button"
                                    disabled={line.qty < 2}
                                    aria-label={`פחות ${line.name}`}
                                    onClick={() => stepLineQty(w, line.id, -1)}
                                    className="w-9 h-9 rounded-full border-[1.5px] border-[#dccfba] text-[20px] leading-none flex items-center justify-center disabled:opacity-35 hover:border-[#1f3d2b]"
                                  >
                                    −
                                  </button>
                                  <em className="not-italic text-[14px] font-medium">
                                    {line.qty === 1 ? "טיפול אחד" : `${line.qty} טיפולים`}
                                  </em>
                                  <button
                                    type="button"
                                    aria-label={`עוד ${line.name}`}
                                    onClick={() => stepLineQty(w, line.id, 1)}
                                    className="w-9 h-9 rounded-full border-[1.5px] border-[#dccfba] text-[20px] leading-none flex items-center justify-center hover:border-[#1f3d2b]"
                                  >
                                    +
                                  </button>
                                </div>
                              )}
                            </div>
                            <b className="whitespace-nowrap text-[17px]">{formatNis(line.price)}</b>
                            <button
                              type="button"
                              aria-label={`הסרת ${line.name}`}
                              onClick={() => removeLine(w, line.id)}
                              className="w-10 h-10 text-[26px] leading-none text-[#1f3d2b] hover:text-rose-700"
                            >
                              ×
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>

              {discountApplied && (
                <div className="flex justify-between pt-2.5 text-[#80602f] font-bold text-[15px]">
                  <span>
                    {activePromo.line} · {activePromo.code}
                  </span>
                  <b dir="ltr" className="whitespace-nowrap">
                    -{activePromo.off} ₪
                  </b>
                </div>
              )}

              <div className="flex justify-between items-baseline gap-3 pt-3.5 font-bold">
                <span>סה״כ לתשלום</span>
                <b className="font-frank font-bold text-[38px] leading-none text-[#1f3d2b] whitespace-nowrap">
                  {formatNis(finalTotal)}
                </b>
              </div>

              {seriesSavings > 0 && (
                <div className="text-[#80602f] font-bold text-[15px] mt-1">
                  חיסכון של {formatNis(seriesSavings)} בזכות הסדרות
                </div>
              )}
            </div>

            {/* Client Details & Send Controls */}
            <div className="space-y-3.5">
              <label className="block font-bold text-[15px]">
                <span>
                  שם מלא <span className="text-rose-700">*</span>
                </span>
                <input
                  id="quote-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setValidationError("");
                  }}
                  placeholder="הזינו את שמכם"
                  className="block w-full min-h-[50px] mt-1 px-3.5 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[16px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                />
              </label>

              <label className="block font-bold text-[15px]">
                <span>
                  טלפון לחזרה <span className="text-rose-700">*</span>
                </span>
                <input
                  id="quote-phone"
                  type="tel"
                  autoComplete="tel"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setValidationError("");
                  }}
                  placeholder="050-1234567"
                  className="block w-full min-h-[50px] mt-1 px-3.5 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[16px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                />
              </label>

              {duo && (
                <label className="block font-bold text-[15px]">
                  <span>שם בן או בת הזוג</span>
                  <input
                    type="text"
                    autoComplete="off"
                    value={name2}
                    onChange={(e) => setName2(e.target.value)}
                    className="block w-full min-h-[50px] mt-1 px-3.5 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[16px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                  />
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="block font-bold text-[15px]">
                  <span>תאריך מועדף</span>
                  <input
                    type="date"
                    min={todayIso}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="block w-full min-h-[50px] mt-1 px-3 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[15px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                  />
                </label>
                <label className="block font-bold text-[15px]">
                  <span>שעה מועדפת</span>
                  <input
                    type="time"
                    step={900}
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="block w-full min-h-[50px] mt-1 px-3 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[15px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                  />
                </label>
              </div>

              <fieldset>
                <legend className="font-bold text-[15px] mb-1.5">בקשה מיוחדת</legend>
                <label className="flex gap-3 items-center p-3.5 min-h-[54px] bg-[#f8ebe6] rounded-[14px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={naturalOnly}
                    onChange={(e) => setNaturalOnly(e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-[#1f3d2b]"
                  />
                  <span className="font-semibold text-[15px]">
                    שימוש במוצרים טבעיים בלבד
                    <small className="block text-[14px] font-normal text-[#5c5349]">
                      למשל: מסכת פשתן, צמח אלוורה וסבון חפיפה טבעי בהכנה ביתית
                    </small>
                  </span>
                </label>
              </fieldset>

              {(!isJanPromo || duo) && (
                <div>
                  <label className="block font-bold text-[15px]">
                    <span>קוד הנחה</span>
                    <input
                      type="text"
                      dir="ltr"
                      style={{ textAlign: "right" }}
                      autoComplete="off"
                      autoCapitalize="characters"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="block w-full min-h-[50px] mt-1 px-3.5 py-2 border-[1.5px] border-[#5c5349]/60 rounded-[14px] bg-white font-normal text-[16px] focus:outline-none focus:ring-2 focus:ring-[#80602f]"
                    />
                  </label>
                  {promoStatusMessage && (
                    <p role="status" className="mt-1.5 text-[14px] font-bold text-[#80602f]">
                      {promoStatusMessage}
                    </p>
                  )}
                </div>
              )}

              {validationError && (
                <p
                  role="alert"
                  className="text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold"
                >
                  {validationError}
                </p>
              )}

              <button
                type="button"
                disabled={totalCount === 0 || submitting}
                onClick={handleSendWhatsApp}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[56px] px-5 py-3.5 rounded-[30px] bg-[#1f3d2b] text-white font-bold text-[18px] cursor-pointer hover:opacity-95 transition-opacity disabled:bg-[#dccfba] disabled:text-[#2b2b2b]/60 disabled:cursor-not-allowed shadow-md"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <MessageCircle className="w-5 h-5" />
                )}
                <span>שליחת הצעת המחיר בוואטסאפ לאביבית</span>
              </button>

              <button
                type="button"
                disabled={totalCount === 0 || submitting}
                onClick={handleSendViaSiteOnly}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-2.5 rounded-[30px] bg-white border-2 border-[#1f3d2b] text-[#1f3d2b] font-bold text-[16px] cursor-pointer hover:bg-[#f8ebe6]/60 transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                <span>שליחת הצעת המחיר לאביבית דרך האתר (ללא וואטסאפ)</span>
              </button>

              <button
                type="button"
                disabled={totalCount === 0}
                onClick={handleCopySummary}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-[30px] bg-transparent border border-[#dccfba] text-[#1f3d2b] font-semibold text-[15px] cursor-pointer hover:border-[#80602f] transition-colors disabled:opacity-40"
              >
                <Copy className="w-4 h-4" />
                <span>העתקת הסיכום</span>
              </button>

              {copyMsg && (
                <p role="status" className="text-[14px] text-[#5c5349]">
                  {copyMsg}
                </p>
              )}
            </div>
          </div>

          {/* Step 2 Unlocked Banner (Appears once quote has been sent!) */}
          {submittedQuote && (
            <div
              ref={unlockedBannerRef}
              className="mt-8 rounded-3xl bg-gradient-to-br from-[#e7ece5] via-[#fbf5ef] to-[#f8ebe6] border-2 border-[#1f3d2b] p-6 sm:p-7 shadow-lg"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-[#1f3d2b] text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#80602f] bg-white/80 px-2.5 py-0.5 rounded-full border border-[#dccfba] mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    שלב 1 הושלם · שלב 2 נפתח עבורך
                  </span>
                  <h3 className="font-frank font-bold text-2xl text-[#1f3d2b]">
                    הצעת המחיר נשלחה לאביבית! כעת ניתן למלא הצהרת בריאות
                  </h3>
                  <p className="text-sm sm:text-base text-[#5c5349] mt-1">
                    לחצו על הכפתור למטה כדי לבחור בין <b>הצהרת בריאות כללית</b> לבין{" "}
                    <b>הצהרת בריאות לנשים אחרי לידה</b>. רק לאחר מילוי ושליחת הצהרת הבריאות אביבית
                    תשלח אליכם אישור תור.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openHealthDeclarationChoiceModal}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1f3d2b] text-white font-bold text-lg px-8 py-4 hover:opacity-95 transition-opacity shadow-md cursor-pointer mt-2"
              >
                <ClipboardCheck className="w-5 h-5" />
                <span>מילוי הצהרת בריאות (פתיחת 2 האפשרויות)</span>
              </button>
            </div>
          )}

          {/* What happens after sending */}
          <h2 className="font-bold text-[24px] leading-[1.2] text-[#1f3d2b] mt-9 pb-2 border-b border-[#dccfba]">
            מה קורה אחרי השליחה?
          </h2>
          <ol className="list-decimal ps-6 mt-3.5 space-y-1.5 text-[16px]">
            <li>הצעת המחיר מגיעה ישירות לאביבית, ונפתחת עבורך האפשרות למלא הצהרת בריאות.</li>
            <li>בוחרים וממלאים את הצהרת הבריאות המתאימה (כללית או לנשים אחרי לידה).</li>
            <li>רק לאחר שאביבית מקבלת ובודקת את הצהרת הבריאות, נשלח אליך אישור תור סופי בוואטסאפ.</li>
          </ol>
          <p className="text-[15px] text-[#5c5349] mt-3">
            המועד סופי רק אחרי אישור התור מאביבית. לשאלות:{" "}
            <span className="whitespace-nowrap font-semibold" dir="ltr">
              052-729-5559
            </span>
            . הסדרות תקפות לשלושה חודשים, ובסדרת 5 טיפולי גוף אפשר לבחור בין טיפולי הגוף.
          </p>
        </div>
      </section>

      {/* Fixed Bottom Summary Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-[#1f3d2b] text-white py-3 shadow-2xl">
        <div className="max-w-[760px] mx-auto px-[18px] flex items-center justify-between gap-3.5">
          <div>
            <b className="block text-[26px] leading-[1.1] whitespace-nowrap">
              {formatNis(finalTotal)}
            </b>
            <span className="text-[14px] sm:text-[15px] text-white/90">
              {totalCount
                ? totalCount === 1
                  ? "נבחר טיפול אחד"
                  : `נבחרו ${totalCount} טיפולים`
                : "בוחרים טיפול כדי להתחיל"}
            </span>
          </div>
          <a
            href="#sum"
            className="bg-white text-[#1f3d2b] font-bold rounded-[28px] px-5 py-3 text-[15px] sm:text-[16px] no-underline whitespace-nowrap hover:bg-[#fbf5ef] transition-colors"
          >
            לסיכום ולשליחה
          </a>
        </div>
      </div>
    </div>
  );
};

export default PriceQuoteCalculator;
