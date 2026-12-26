import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Copy, Loader2, Share2, ShieldCheck } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { db, HEALTH_DECLARATIONS_COLLECTION } from "@/lib/firebase";
import { getSubmittedQuote } from "@/lib/quoteGate";
import { useHealthAccess } from "@/hooks/useHealthAccess";
import HealthDeclarationGate from "@/components/HealthDeclarationGate";

type YesNo = "" | "yes" | "no";
type Point = { x: number; y: number };

const WHATSAPP_NUMBER = "972527295559";
const CLINIC_EMAIL = "avivit1611@gmail.com";
const MAX_GMAIL_URL_LEN = 7000;

const MED_QUESTIONS: string[] = [
  "מחלת לב, אי־ספיקת לב או הפרעות קצב",
  "קוצב לב או שתל אלקטרוני / מתכתי",
  "לחץ דם גבוה או נמוך",
  "פקקת ורידים (DVT), קרישי דם או תסחיף",
  "הפרעת קרישה או נטייה לשטפי דם",
  "דליות בולטות או דלקת בוורידים",
  "סוכרת או ירידה בתחושה בגפיים",
  "מחלת כליות",
  "פעילות יתר של בלוטת התריס",
  "סרטן – כיום או בעבר (כולל טיפולים)",
  "הסרת בלוטות לימפה / לימפדמה",
  "חום, זיהום, שפעת או דלקת חריפה כרגע",
  "אסתמה או מחלת ריאות",
  "אפילפסיה או נטייה להתעלפות",
  "מחלה אוטואימונית (לופוס, טרשת נפוצה וכד')",
  "אוסטאופורוזיס",
  "בעיות עור או קרקפת, פצעים פתוחים, פריחה או כוויות",
  "ניתוח, פציעה או שבר בחצי השנה האחרונה",
  "טיפול אסתטי לאחרונה (בוטוקס, מילוי, ליפוסקשן)",
  "כאבי גב / צוואר / מפרקים או הגבלה בתנועה",
  "רגישות לחום או קושי בוויסות חום הגוף",
  "רגישות לצלילים או לאור (טנטון, מכשיר שמיעה, מיגרנות)",
  "אלרגיה (לשמנים, קרמים, אגוזים, ריחות, חימר, לטקס, מתכות)",
  "פחד ממחטים",
  "הריון, אפשרות להריון או הנקה",
];

const TREATMENT_GROUPS: [string, string[]][] = [
  [
    "ספא וחמשת החושים",
    [
      "ספא ראש יפני",
      "ספא ראש יפני זוגי",
      "מסע חמשת החושים KITCHY",
      "מסע חמשת החושים KITCHY זוגי",
      "ספא רגליים",
    ],
  ],
  [
    "מגע ועיסוי",
    [
      "עיסוי לימפתי – שיטת BLOSSOM",
      "פרסותרפיה",
      "מדרותרפיה",
      "עיסוי פיסול פנים",
      "עיסוי שוודי",
      "עיסוי איורוודי בשמן שומשום חם",
      "עיסוי קצוות (ראש, ידיים, רגליים)",
      "כוסות רוח",
      "אבנים חמות",
    ],
  ],
  [
    "טיפולי חום",
    [
      "סאונת אינפרא אדום רחוק FIR",
      "סאונת בוץ בנטונייט ואינפרא אדום",
      "טיפול חום ממוקד ONETSU",
      "מסע חום משולב (FIR + ONETSU)",
    ],
  ],
  [
    "צלילים, נשימה ותודעה",
    [
      "סאונד הילינג אישי",
      "סאונד הילינג קבוצתי",
      "קערות טיבטיות",
      "טיפול נשימה",
      "מסע נשימה וצלילים",
      "אימון ליצירת מציאות מבחירה",
      "קבוצת נשים – יצירת מציאות מבחירה",
    ],
  ],
  ["דיקור", ["דיקור יבש IMS"]],
];

const HEAT_TREATMENTS = TREATMENT_GROUPS[2][1];
const DRY_NEEDLING_TREATMENT = "דיקור יבש IMS";

const HEAT_QUESTIONS: string[] = [
  "שתית אלכוהול ב־24 השעות האחרונות?",
  "יש לך שתלים (מתכת, סיליקון) באזור הטיפול?",
  "הגעת לטיפול בצום או בלי לשתות מים?",
];

const CONSENT_ITEMS: string[] = [
  "אני מצהיר/ה שכל הפרטים שמסרתי נכונים ומלאים, ולא הסתרתי מידע על מצבי הבריאותי.",
  "ידוע לי שהטיפול אינו מהווה תחליף לטיפול רפואי ואינו כולל אבחנה רפואית.",
  "ידוע לי שהמטפלת היא אחות מוסמכת, אך הטיפולים בקליניקה הם טיפולים משלימים ואינם פעולה סיעודית.",
  "ידוע לי שבמצבים מסוימים יידרש אישור רופא לפני הטיפול.",
  "ידוע לי שלאחר הטיפול ייתכנו תגובות חולפות: עייפות, צמא, הטלת שתן מוגברת, אדמומיות או רגישות קלה. לאחר כוסות רוח, מדרותרפיה או דיקור ייתכנו גם סימנים כחולים חולפים.",
  "אני מתחייב/ת לעדכן על כל שינוי במצבי הבריאותי לפני כל טיפול.",
  "אני רשאי/ת לבקש להפסיק את הטיפול בכל שלב.",
  "ידוע לי שהמידע שמסרתי יישמר בסודיות.",
  "אני מסכים/ה לקבל את הטיפולים שבחרתי בקליניקה.",
];

const pad2 = (n: number) => String(n).padStart(2, "0");

const getTodayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatDateIL = (iso: string) => {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}.${m}.${y}`;
};

const getAgeFromIso = (iso: string): number | null => {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  const t = new Date();
  let age = t.getFullYear() - y;
  if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) {
    age -= 1;
  }
  return age;
};

const yesNoToHebrew = (v: YesNo) => (v === "yes" ? "כן" : v === "no" ? "לא" : "");

const copyTextFallback = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
};

const HealthDeclaration = () => {
  const location = useLocation();
  const initialQuote = useMemo(() => getSubmittedQuote(), []);
  const allowed = useHealthAccess(location.search);

  // Personal details (prefilled from submitted quote when available)
  const [fullName, setFullName] = useState(initialQuote?.clientName ?? "");
  const [idNumber, setIdNumber] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState(initialQuote?.clientPhone ?? "");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // Treatments
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);
  const [treatmentOther, setTreatmentOther] = useState("");

  // Medical questions (q1..q25)
  const [medAnswers, setMedAnswers] = useState<Record<string, YesNo>>({});
  const [medDetails, setMedDetails] = useState<Record<string, string>>({});

  // Medications
  const [medsAnswer, setMedsAnswer] = useState<YesNo>("");
  const [medsDetail, setMedsDetail] = useState("");

  // Heat treatments gate & questions
  const [heatSel, setHeatSel] = useState<YesNo>("");
  const [heatAnswers, setHeatAnswers] = useState<Record<string, YesNo>>({});

  // Dry needling gate & consent
  const [dnSel, setDnSel] = useState<YesNo>("");
  const [dryNeedlingAgree, setDryNeedlingAgree] = useState(false);

  // Consent & photo
  const [agree, setAgree] = useState(false);
  const [photoConsent, setPhotoConsent] = useState<YesNo>("");

  // Signature
  const [signName, setSignName] = useState(initialQuote?.clientName ?? "");
  const [signDate, setSignDate] = useState(getTodayIso);
  const [signed, setSigned] = useState(false);

  // Guardian (under 14)
  const [guardianName, setGuardianName] = useState("");
  const [guardianSignature, setGuardianSignature] = useState("");

  // UI & validation state
  const [errorText, setErrorText] = useState("");
  const [badIds, setBadIds] = useState<Set<string>>(new Set());
  const [linkCopied, setLinkCopied] = useState(false);
  const [mailCopiedMsg, setMailCopiedMsg] = useState("");
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [savingToDb, setSavingToDb] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);

  // Refs
  const pickerRef = useRef<HTMLDetailsElement | null>(null);
  const errsRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Point[][]>([]);
  const drawingRef = useRef(false);
  const savedDocIdRef = useRef<string | null>(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "הצהרת בריאות והסכמה לטיפול · BLOSSOM";
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const redrawSignature = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.lineWidth = 2.4;
    cx.lineCap = "round";
    cx.lineJoin = "round";
    cx.strokeStyle = "#1f3d2b";
    for (const s of strokesRef.current) {
      cx.beginPath();
      s.forEach((p, idx) => {
        if (idx === 0) cx.moveTo(p.x, p.y);
        else cx.lineTo(p.x, p.y);
      });
      cx.stroke();
    }
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr;
      cv.height = r.height * dpr;
      const cx = cv.getContext("2d");
      if (cx) {
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawSignature();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [redrawSignature]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    strokesRef.current.push([getCanvasPoint(e)]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const strokes = strokesRef.current;
    if (!strokes.length) return;
    strokes[strokes.length - 1].push(getCanvasPoint(e));
    redrawSignature();
  };

  const handlePointerEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const strokes = strokesRef.current;
    if (strokes.length && strokes[strokes.length - 1].length > 2) {
      setSigned(true);
    }
  };

  const handleClearSignature = () => {
    strokesRef.current = [];
    setSigned(false);
    redrawSignature();
  };

  const chosenTreatments = useMemo(() => {
    const list = [...selectedTreatments];
    const other = treatmentOther.trim();
    if (other) list.push(`אחר: ${other}`);
    return list;
  }, [selectedTreatments, treatmentOther]);

  const toggleTreatment = (value: string, checked: boolean) => {
    setSelectedTreatments((prev) => {
      if (checked) {
        return prev.includes(value) ? prev : [...prev, value];
      }
      return prev.filter((item) => item !== value);
    });
    if (checked) {
      if (HEAT_TREATMENTS.includes(value)) {
        setHeatSel("yes");
      }
      if (value === DRY_NEEDLING_TREATMENT) {
        setDnSel("yes");
      }
    }
  };

  const summaryText = useMemo(() => {
    const L: string[] = ["הצהרת בריאות והסכמה לטיפול · BLOSSOM", ""];
    L.push(
      `שם: ${fullName.trim()}`,
      `ת.ז: ${idNumber.trim()}`,
      `תאריך לידה: ${formatDateIL(birthDate)}`,
      `טלפון: ${phone.trim()}`
    );
    if (address.trim()) L.push(`כתובת: ${address.trim()}`);
    if (email.trim()) L.push(`דוא"ל: ${email.trim()}`);
    if (emergencyContact.trim()) L.push(`איש קשר לחירום: ${emergencyContact.trim()}`);

    L.push("", `טיפולים מבוקשים (${chosenTreatments.length}):`, ...chosenTreatments.map((x) => `• ${x}`));

    L.push("", "שאלון רפואי:");
    const yesLines: string[] = [];
    const noList: string[] = [];
    MED_QUESTIONS.forEach((q, idx) => {
      const id = `q${idx + 1}`;
      const a = yesNoToHebrew(medAnswers[id] ?? "");
      if (a === "כן") {
        yesLines.push(`• ${q}: כן – ${(medDetails[id] ?? "").trim()}`);
      } else if (a === "לא") {
        noList.push(q);
      } else {
        yesLines.push(`• ${q}: לא נענה`);
      }
    });
    L.push(...(yesLines.length ? yesLines : ['• אין תשובות "כן"']));
    L.push(`• שאר השאלות (${noList.length}): לא`);

    const m = yesNoToHebrew(medsAnswer);
    L.push("", `תרופות קבועות: ${m || "לא נענה"}${m === "כן" ? ` – ${medsDetail.trim()}` : ""}`);

    const hs = yesNoToHebrew(heatSel);
    L.push("", `טיפול חום: ${hs || "לא נענה"}`);
    if (hs === "כן") {
      HEAT_QUESTIONS.forEach((q, idx) => {
        const ha = yesNoToHebrew(heatAnswers[`heat${idx + 1}`] ?? "");
        L.push(`• ${q} ${ha || "לא נענה"}`);
      });
    }

    const ds = yesNoToHebrew(dnSel);
    L.push(
      "",
      `טיפול בדיקור יבש: ${ds || "לא נענה"}${
        ds === "כן" ? ` · הסכמה לדיקור: ${dryNeedlingAgree ? "כן" : "לא סומנה"}` : ""
      }`
    );
    L.push(`אישור ההצהרה וההסכמה: ${agree ? "כן" : "לא"}`);
    L.push(`הסכמה לצילום לפני ואחרי: ${yesNoToHebrew(photoConsent) || "לא נענה"}`);
    L.push('אושר סעיף מרחב מוגן (ממ"ד)');
    L.push(
      "",
      `נחתם על ידי: ${signName.trim()} · ${formatDateIL(signDate)}${signed ? " · חתימה באצבע בוצעה" : ""}`
    );
    if (guardianName.trim()) {
      L.push(`הורה / אפוטרופוס: ${guardianName.trim()} · אישור: ${guardianSignature.trim()}`);
    }
    return L.join("\n");
  }, [
    fullName,
    idNumber,
    birthDate,
    phone,
    address,
    email,
    emergencyContact,
    chosenTreatments,
    medAnswers,
    medDetails,
    medsAnswer,
    medsDetail,
    heatSel,
    heatAnswers,
    dnSel,
    dryNeedlingAgree,
    agree,
    photoConsent,
    signName,
    signDate,
    signed,
    guardianName,
    guardianSignature,
  ]);

  const whatsappUrl = useMemo(
    () => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(summaryText)}`,
    [summaryText]
  );

  const gmailUrl = useMemo(() => {
    const su = encodeURIComponent(`הצהרת בריאות BLOSSOM · ${fullName.trim()}`);
    const pre = `https://mail.google.com/mail/?view=cm&fs=1&to=${CLINIC_EMAIL}&su=${su}&body=`;
    let body = encodeURIComponent(summaryText);
    if ((pre + body).length > MAX_GMAIL_URL_LEN) {
      const keep = summaryText
        .split("\n")
        .filter((l) => !/^• .*: לא$|^• שאר השאלות/.test(l));
      let t2 = keep.join("\n");
      while (encodeURIComponent(t2).length > MAX_GMAIL_URL_LEN - pre.length - 200 && t2.length > 50) {
        t2 = t2.slice(0, Math.floor(t2.length * 0.9));
      }
      body = encodeURIComponent(`${t2}\n\n(ההצהרה המלאה בהודעת הוואטסאפ)`);
    }
    return pre + body;
  }, [summaryText, fullName]);

  const validate = () => {
    const errs: string[] = [];
    const nextBad = new Set<string>();

    if (!fullName.trim()) errs.push("שם מלא");
    if (idNumber.trim().length < 5) errs.push("תעודת זהות תקינה");
    if (phone.trim().length < 7) errs.push("טלפון תקין");

    if (!chosenTreatments.length) {
      errs.push("בחירת טיפול מבוקש");
      nextBad.add("pick");
    }

    const hs = yesNoToHebrew(heatSel);
    const ds = yesNoToHebrew(dnSel);
    if (hs === "לא" && chosenTreatments.some((x) => HEAT_TREATMENTS.includes(x))) {
      errs.push("בחרת טיפול חום ברשימה, יש לסמן כן בשאלת טיפול החום");
      nextBad.add("heat_sel_row");
    }
    if (ds === "לא" && chosenTreatments.includes(DRY_NEEDLING_TREATMENT)) {
      errs.push("בחרת דיקור יבש ברשימה, יש לסמן כן בשאלת הדיקור");
      nextBad.add("dn_sel_row");
    }
    if (ds === "כן" && !dryNeedlingAgree) {
      errs.push("הסכמה לדיקור יבש");
      nextBad.add("dn_row");
    }

    let miss = 0;
    MED_QUESTIONS.forEach((_, idx) => {
      const id = `q${idx + 1}`;
      const a = medAnswers[id] ?? "";
      if (!a || (a === "yes" && !(medDetails[id] ?? "").trim())) {
        miss += 1;
        nextBad.add(`${id}_row`);
      }
    });

    if (!medsAnswer || (medsAnswer === "yes" && !medsDetail.trim())) {
      miss += 1;
      nextBad.add("meds_row");
    }

    if (!heatSel) {
      miss += 1;
      nextBad.add("heat_sel_row");
    } else if (heatSel === "yes") {
      HEAT_QUESTIONS.forEach((_, idx) => {
        const id = `heat${idx + 1}`;
        if (!heatAnswers[id]) {
          miss += 1;
          nextBad.add(`${id}_row`);
        }
      });
    }

    if (!dnSel) {
      miss += 1;
      nextBad.add("dn_sel_row");
    }

    if (!photoConsent) {
      miss += 1;
      nextBad.add("photo_row");
    }

    if (miss) {
      errs.push(miss === 1 ? "שאלה אחת בלי תשובה או בלי פירוט" : `${miss} שאלות בלי תשובה או בלי פירוט`);
    }

    if (!agree) {
      errs.push("אישור ההצהרה וההסכמה");
      nextBad.add("agree_row");
    }
    if (!signName.trim()) errs.push("שם החותם/ת");
    if (!signed) errs.push("חתימה באצבע");

    const a = getAgeFromIso(birthDate);
    if (a !== null && a < 14 && (!guardianName.trim() || !guardianSignature.trim())) {
      errs.push("פרטי ההורה (מתחת לגיל 14)");
    }

    setBadIds(nextBad);
    if (errs.length) {
      setErrorText(`כדי לשלוח, חסר: ${errs.join(" · ")}`);
      window.setTimeout(() => {
        const firstBadId = Array.from(nextBad)[0];
        const target = (firstBadId ? document.getElementById(firstBadId) : null) || errsRef.current;
        target?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "center",
        });
      }, 20);
      return false;
    }

    setErrorText("");
    return true;
  };

  const exportSignatureDataUrl = () => {
    const cv = canvasRef.current;
    if (!cv) return "";
    const targetW = Math.min(480, cv.width || 480);
    const ratio = cv.width ? targetW / cv.width : 1;
    const targetH = Math.max(120, Math.round((cv.height || 180) * ratio));
    const off = document.createElement("canvas");
    off.width = targetW;
    off.height = targetH;
    const ctx = off.getContext("2d");
    if (!ctx) return cv.toDataURL("image/png");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(cv, 0, 0, targetW, targetH);
    const png = off.toDataURL("image/png");
    return png.length <= 190000 ? png : off.toDataURL("image/webp", 0.7);
  };

  const saveDeclarationToFirebase = async (): Promise<boolean> => {
    if (savedDocIdRef.current) return true;
    const signatureDataUrl = exportSignatureDataUrl();
    if (!signatureDataUrl || signatureDataUrl.length < 20) {
      toast.error("לא ניתן היה לשמור את החתימה. נסו לחתום שוב.");
      return false;
    }

    const medPositiveAnswers: string[] = [];
    let medNoCount = 0;
    MED_QUESTIONS.forEach((q, idx) => {
      const id = `q${idx + 1}`;
      const ans = medAnswers[id] ?? "";
      if (ans === "yes") {
        medPositiveAnswers.push(`${q}: ${(medDetails[id] ?? "").trim()}`);
      } else if (ans === "no") {
        medNoCount += 1;
      }
    });

    const heatDetails =
      heatSel === "yes"
        ? HEAT_QUESTIONS.map((q, idx) => `${q} ${yesNoToHebrew(heatAnswers[`heat${idx + 1}`] ?? "") || "לא נענה"}`).join(" | ")
        : "";

    setSavingToDb(true);
    try {
      const docRef = await addDoc(collection(db, HEALTH_DECLARATIONS_COLLECTION), {
        fullName: fullName.trim().slice(0, 120),
        idNumber: idNumber.trim().slice(0, 20),
        birthDate: birthDate.trim().slice(0, 20),
        phone: phone.trim().slice(0, 30),
        address: address.trim().slice(0, 200),
        email: email.trim().slice(0, 120),
        emergencyContact: emergencyContact.trim().slice(0, 200),
        treatments: chosenTreatments.slice(0, 40),
        medPositiveAnswers: medPositiveAnswers.slice(0, 30),
        medNoCount,
        medsAnswer: medsAnswer as "yes" | "no",
        medsDetail: medsDetail.trim().slice(0, 1000),
        heatSelected: heatSel as "yes" | "no",
        heatDetails: heatDetails.slice(0, 1000),
        dryNeedlingSelected: dnSel as "yes" | "no",
        dryNeedlingAgree,
        agree: true,
        photoConsent: photoConsent as "yes" | "no",
        signName: signName.trim().slice(0, 120),
        signDate: signDate.trim().slice(0, 20),
        signatureDataUrl,
        guardianName: guardianName.trim().slice(0, 120),
        guardianSignature: guardianSignature.trim().slice(0, 120),
        summaryText: summaryText.slice(0, 12000),
        status: "new",
        createdAt: serverTimestamp(),
      });
      savedDocIdRef.current = docRef.id;
      setSavedToDb(true);
      return true;
    } catch (err) {
      console.error("Failed to save health declaration:", err);
      toast.error("אירעה שגיאה בשמירת ההצהרה במאגר. ניתן לשלוח גם בוואטסאפ או במייל.");
      return false;
    } finally {
      setSavingToDb(false);
    }
  };

  const handleSaveToClinic = async () => {
    if (!validate() || savingToDb) return;
    const ok = await saveDeclarationToFirebase();
    if (ok) {
      toast.success("הצהרת הבריאות נשמרה בהצלחה בתיק שלך בקליניקה!");
    }
  };

  const handleSendGuard = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validate()) {
      e.preventDefault();
      return;
    }
    if (!savedDocIdRef.current && !savingToDb) {
      void saveDeclarationToFirebase();
    }
  };

  const handleCopyForOtherMail = async () => {
    if (!validate()) return;
    const ok = await copyTextFallback(
      `אל: ${CLINIC_EMAIL}\nנושא: הצהרת בריאות BLOSSOM · ${fullName.trim()}\n\n${summaryText}`
    );
    if (ok) {
      setMailCopiedMsg("הועתק! פתחו מייל חדש, הדביקו ושלחו לכתובת avivit1611@gmail.com");
      toast.success("ההצהרה הועתקה ללוח");
    } else {
      setMailCopiedMsg("לא הצלחתי להעתיק אוטומטית.");
    }
  };

  const handleCopySummary = async () => {
    const ok = await copyTextFallback(summaryText);
    if (ok) {
      setSummaryCopied(true);
      toast.success("הסיכום הועתק ללוח");
      window.setTimeout(() => setSummaryCopied(false), 3000);
    } else {
      toast.error("לא ניתן להעתיק אוטומטית, אפשר לסמן ולהעתיק ידנית");
    }
  };

  const handleCopyPageLink = async () => {
    const url = `${window.location.origin}/health/general?direct=1`;
    const ok = await copyTextFallback(url);
    if (ok) {
      setLinkCopied(true);
      toast.success("הקישור הישיר להצהרת הבריאות הכללית הועתק!");
      window.setTimeout(() => setLinkCopied(false), 3000);
    } else {
      toast.error("לא ניתן היה להעתיק את הקישור");
    }
  };

  if (!allowed) {
    return <HealthDeclarationGate formTitle="הצהרת בריאות כללית" />;
  }

  const treatmentCountLabel = chosenTreatments.length
    ? chosenTreatments.length === 1
      ? "נבחר טיפול אחד"
      : `נבחרו ${chosenTreatments.length} טיפולים`
    : "לא נבחר טיפול";

  const renderYesNoRow = (
    id: string,
    label: React.ReactNode,
    value: YesNo,
    onChange: (v: YesNo) => void,
    options?: {
      withDetail?: boolean;
      detailValue?: string;
      onDetailChange?: (v: string) => void;
      striped?: boolean;
    }
  ) => {
    const isBad = badIds.has(`${id}_row`);
    return (
      <div
        key={id}
        id={`${id}_row`}
        className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 items-center px-3 py-2.5 rounded-[10px] ${
          options?.striped ? "bg-[#f8ebe6]" : ""
        } ${isBad ? "outline outline-2 outline-[#b3261e]" : ""}`}
      >
        <span className="text-[16px] leading-[1.55] text-[#2b2b2b]">{label}</span>
        <span className="flex gap-1.5">
          {(["yes", "no"] as const).map((opt) => {
            const checked = value === opt;
            return (
              <label
                key={opt}
                className={`relative flex items-center justify-center min-w-[56px] min-h-[44px] px-3 rounded-[22px] border cursor-pointer font-medium transition-colors select-none ${
                  checked
                    ? "bg-[#1f3d2b] text-white border-[#1f3d2b]"
                    : "bg-white text-[#2b2b2b] border-[#e6dccb] hover:border-[#a8875a]"
                }`}
              >
                <input
                  type="radio"
                  name={id}
                  id={`${id}_${opt}`}
                  value={opt}
                  checked={checked}
                  onChange={() => onChange(opt)}
                  className="sr-only"
                />
                {opt === "yes" ? "כן" : "לא"}
              </label>
            );
          })}
        </span>
        {options?.withDetail && value === "yes" && (
          <label className="col-span-full flex flex-col gap-1 text-[15px] mt-1">
            <span>
              פירוט <span className="text-[#b3261e]">*</span>
            </span>
            <input
              type="text"
              id={`${id}_detail`}
              value={options.detailValue ?? ""}
              onChange={(e) => options.onDetailChange?.(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
            />
          </label>
        )}
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fbf5ef] text-[#2b2b2b] font-heebo text-[16px] leading-[1.55] overflow-x-clip"
    >
      {/* Top navigation bar back to BLOSSOM site */}
      <div className="sticky top-0 z-30 bg-[#fbf5ef]/95 backdrop-blur border-b border-[#e6dccb]">
        <div className="max-w-[760px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f3d2b] hover:text-[#a8875a] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה לאתר BLOSSOM</span>
            </Link>
            <span className="text-[#e6dccb]">|</span>
            <Link
              to="/health/postpartum"
              className="text-xs sm:text-sm font-medium text-[#a8875a] hover:text-[#1f3d2b] transition-colors"
            >
              מעבר להצהרת בריאות אחרי לידה
            </Link>
          </div>
          <button
            type="button"
            onClick={handleCopyPageLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e6dccb] bg-white text-xs sm:text-sm font-medium text-[#1f3d2b] hover:border-[#a8875a] transition-colors"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#1f3d2b]" />
                <span>הקישור הועתק!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#a8875a]" />
                <span>העתקת קישור להצהרה</span>
              </>
            )}
          </button>
        </div>
      </div>

      <main className="max-w-[760px] mx-auto px-4 pt-5 pb-16">
        {/* Header */}
        <header className="flex items-center gap-4 pb-[18px] pt-2 border-b border-[#e6dccb]">
          <img
            src="/blossom-seal.webp"
            alt="BLOSSOM"
            className="w-[70px] h-[70px] sm:w-[88px] sm:h-[88px] rounded-full shrink-0 object-cover"
          />
          <div>
            <h1 className="font-frank font-bold text-[28px] sm:text-[32px] leading-[1.05] text-[#1f3d2b] mb-1.5">
              הצהרת בריאות והסכמה לטיפול
            </h1>
            <p className="text-[#a8875a] text-[15px] m-0">
              Blossom | אביבית פדלון – רפואה אינטגרטיבית · כפר יונה
            </p>
          </div>
        </header>

        <div className="bg-[#f3d9d6] rounded-[12px] px-4 py-3 mt-[18px] mb-2 text-[15px]">
          ממלאים בטלפון, חותמים באצבע, ובסוף שולחים לאביבית בוואטסאפ (052-729-5559) וגם במייל.
        </div>

        <p className="mt-3 mb-2">
          לקוח/ה יקר/ה, ההצהרה נועדה להתאים לך טיפול בטוח ומדויק. יש למלא בכנות לפני הטיפול הראשון ולעדכן בכל שינוי. המידע נשמר בסודיות מלאה.
        </p>

        <form onSubmit={(e) => e.preventDefault()} noValidate>
          {/* 1. Personal details */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            פרטים אישיים
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <label className="flex flex-col gap-1 text-[15px]">
              <span>
                שם מלא <span className="text-[#b3261e]">*</span>
              </span>
              <input
                type="text"
                id="full_name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px]">
              <span>
                תעודת זהות <span className="text-[#b3261e]">*</span>
              </span>
              <input
                type="text"
                id="id_number"
                inputMode="numeric"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px]">
              <span>תאריך לידה</span>
              <input
                type="date"
                id="birth_date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px]">
              <span>
                טלפון <span className="text-[#b3261e]">*</span>
              </span>
              <input
                type="tel"
                id="phone"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px]">
              <span>כתובת</span>
              <input
                type="text"
                id="address"
                autoComplete="street-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px]">
              <span>דוא&quot;ל</span>
              <input
                type="email"
                id="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[15px] sm:col-span-2">
              <span>איש/אשת קשר לחירום + טלפון (לא חובה)</span>
              <input
                type="text"
                id="emergency_contact"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>
          </div>

          {/* 2. Treatments */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            הטיפולים
          </h2>
          <p className="font-bold text-[#1f3d2b] mb-2.5">
            הצהרה זו חלה על כלל הטיפולים בקליניקת BLOSSOM, כולל טיפולים שאבחר בהמשך.
          </p>

          <details
            ref={pickerRef}
            id="pick"
            open={pickerOpen}
            onToggle={(e) => setPickerOpen(e.currentTarget.open)}
            className={`bg-white border border-[#e6dccb] rounded-[12px] my-2 ${
              badIds.has("pick") ? "outline outline-2 outline-[#b3261e]" : ""
            }`}
          >
            <summary className="flex items-center justify-between gap-2.5 px-4 py-3 min-h-[48px] cursor-pointer font-bold text-[#1f3d2b] list-none [&::-webkit-details-marker]:hidden">
              <span>סמן/י טיפול מבוקש *</span>
              <span className="font-medium text-[#6b6258] text-[15px] mr-auto">
                {treatmentCountLabel}
              </span>
              <span className="text-[#a8875a] text-sm">{pickerOpen ? "▴" : "▾"}</span>
            </summary>

            <div className="px-4 pb-3.5">
              {TREATMENT_GROUPS.map(([groupTitle, items]) => (
                <div key={groupTitle}>
                  <h3 className="font-bold text-[15px] text-[#a8875a] mt-3.5 mb-1.5">
                    {groupTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5">
                    {items.map((item) => {
                      const isChecked = selectedTreatments.includes(item);
                      return (
                        <label
                          key={item}
                          className={`flex items-center gap-2 min-h-[40px] px-2 py-1 rounded-[8px] cursor-pointer text-[15px] ${
                            isChecked ? "bg-[#f8ebe6]" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => toggleTreatment(item, e.target.checked)}
                            className="w-5 h-5 shrink-0 accent-[#1f3d2b]"
                          />
                          <span>{item}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <label className="flex flex-col gap-1 text-[15px] mt-3">
                <span>טיפול אחר, שלא מופיע ברשימה</span>
                <input
                  type="text"
                  id="treatment_other"
                  value={treatmentOther}
                  onChange={(e) => setTreatmentOther(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setPickerOpen(false);
                  pickerRef.current?.scrollIntoView({ block: "nearest" });
                }}
                className="w-full mt-3 min-h-[48px] px-5 rounded-[28px] bg-[#1f3d2b] text-white font-bold text-[17px] cursor-pointer hover:opacity-95 transition-opacity"
              >
                אישור
              </button>
            </div>
          </details>

          {chosenTreatments.length > 0 && (
            <p className="text-[14px] text-[#6b6258] my-2">
              {chosenTreatments.length === 1
                ? "נבחר טיפול אחד: "
                : `נבחרו ${chosenTreatments.length} טיפולים: `}
              {chosenTreatments.join(" · ")}
            </p>
          )}

          {/* 3. Medical Questionnaire */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            שאלון רפואי
          </h2>
          <p className="text-[14px] text-[#6b6258] mt-1 mb-2">
            האם יש לך, או היה לך בעבר: יש לסמן כן או לא בכל שאלה. בסימון &quot;כן&quot; נפתח שדה פירוט.
          </p>
          <div className="space-y-1">
            {MED_QUESTIONS.map((question, idx) => {
              const id = `q${idx + 1}`;
              return renderYesNoRow(
                id,
                question,
                medAnswers[id] ?? "",
                (val) => setMedAnswers((prev) => ({ ...prev, [id]: val })),
                {
                  withDetail: true,
                  detailValue: medDetails[id] ?? "",
                  onDetailChange: (val) => setMedDetails((prev) => ({ ...prev, [id]: val })),
                  striped: idx % 2 === 0,
                }
              );
            })}
          </div>

          {/* 4. Medications */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            תרופות
          </h2>
          {renderYesNoRow(
            "meds",
            "האם את/ה נוטל/ת תרופות באופן קבוע?",
            medsAnswer,
            setMedsAnswer,
            {
              withDetail: true,
              detailValue: medsDetail,
              onDetailChange: setMedsDetail,
              striped: true,
            }
          )}
          <p className="text-[14px] text-[#6b6258] mt-2 mb-2">
            במיוחד: מדללי דם, תרופות ללחץ דם, משתנים, סטרואידים, או תרופות הגורמות לרגישות לחום / לאור.
          </p>

          {/* 5. Heat treatments */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            לפני טיפול חום (FIR, אונטסו, סאונה)
          </h2>
          {renderYesNoRow(
            "heat_sel",
            <b>האם בחרת טיפול חום (FIR, אונטסו, סאונה)? *</b>,
            heatSel,
            setHeatSel,
            { striped: true }
          )}
          {heatSel === "yes" && (
            <div className="mt-2">
              <p className="text-[14px] text-[#6b6258] mt-1 mb-2">
                בחרת טיפול חום, לכן חובה לענות על השאלות הבאות.
              </p>
              <div className="space-y-1">
                {HEAT_QUESTIONS.map((q, idx) => {
                  const id = `heat${idx + 1}`;
                  return renderYesNoRow(
                    id,
                    q,
                    heatAnswers[id] ?? "",
                    (val) => setHeatAnswers((prev) => ({ ...prev, [id]: val })),
                    { striped: idx % 2 === 0 }
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Dry needling */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            לטיפול בדיקור יבש (IMS) בלבד
          </h2>
          {renderYesNoRow(
            "dn_sel",
            <b>האם בחרת טיפול בדיקור יבש? *</b>,
            dnSel,
            setDnSel,
            { striped: true }
          )}
          {dnSel === "yes" && (
            <div className="mt-2">
              <p className="mb-2">
                הוסבר לי שבטיפול מוחדרות לשריר מחטים דקות וסטריליות לשימוש חד־פעמי. ייתכנו כאב או רגישות באזור, שטף דם קטן, עייפות או סחרחורת חולפת, ובמקרים נדירים מאוד דימום, זיהום או פגיעה באיבר סמוך.
              </p>
              <label
                id="dn_row"
                className={`flex items-start gap-2.5 px-3 py-2.5 rounded-[10px] bg-[#f8ebe6] my-2.5 cursor-pointer ${
                  badIds.has("dn_row") ? "outline outline-2 outline-[#b3261e]" : ""
                }`}
              >
                <input
                  type="checkbox"
                  id="dry_needling"
                  checked={dryNeedlingAgree}
                  onChange={(e) => setDryNeedlingAgree(e.target.checked)}
                  className="w-[22px] h-[22px] shrink-0 mt-0.5 accent-[#1f3d2b]"
                />
                <span>
                  <b>אני מסכים/ה לטיפול בדיקור יבש *</b>
                </span>
              </label>
            </div>
          )}

          {/* 7. Declaration & Consent */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            הצהרה והסכמה
          </h2>
          <ul className="list-disc ps-5 mb-3 space-y-1.5">
            {CONSENT_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <label
            id="agree_row"
            className={`flex items-start gap-2.5 px-3 py-2.5 rounded-[10px] bg-[#f8ebe6] my-2.5 cursor-pointer ${
              badIds.has("agree_row") ? "outline outline-2 outline-[#b3261e]" : ""
            }`}
          >
            <input
              type="checkbox"
              id="agree"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="w-[22px] h-[22px] shrink-0 mt-0.5 accent-[#1f3d2b]"
            />
            <span>
              <b>קראתי, הבנתי ואני מאשר/ת את הצהרת הבריאות וההסכמה לטיפול *</b>
            </span>
          </label>

          {renderYesNoRow(
            "photo",
            <b>
              אני מסכים/ה לצילום &quot;לפני ואחרי&quot; של אזור הטיפול, ללא פנים, לשימוש בקליניקה וברשתות החברתיות של העסק BLOSSOM. *
            </b>,
            photoConsent,
            setPhotoConsent,
            { striped: true }
          )}

          <div className="bg-[#f3d9d6] rounded-[12px] px-4 py-3 mt-[18px] mb-2 text-[15px]">
            <b>מרחב מוגן:</b> ידוע לי שחדר הטיפולים הוא מרחב מוגן (ממ&quot;ד). בעת מלחמה או אזעקה הטיפול יופסק, והחדר ישמש מרחב מוגן לכלל הנוכחים, תוך שמירה על פרטיותי.
          </div>

          {/* 8. Signature */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            חתימה
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <label className="flex flex-col gap-1 text-[15px]">
              <span>
                שם מלא של החותם/ת <span className="text-[#b3261e]">*</span>
              </span>
              <input
                type="text"
                id="sign_name"
                value={signName}
                onChange={(e) => setSignName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[15px]">
              <span>
                תאריך <span className="text-[#b3261e]">*</span>
              </span>
              <input
                type="date"
                id="sign_date"
                value={signDate}
                onChange={(e) => setSignDate(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>
          </div>

          <p className="text-[14px] text-[#6b6258] mt-3.5 mb-2">חתימה באצבע או בעכבר *</p>
          <div className="bg-white border border-dashed border-[#a8875a] rounded-[12px] relative">
            <canvas
              ref={canvasRef}
              id="pad"
              aria-label="שטח חתימה"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="block w-full h-[180px] touch-none rounded-[12px] cursor-crosshair"
            />
          </div>
          <div className="flex justify-between items-center mt-1.5 text-[14px] text-[#6b6258]">
            <span>{signed ? "נחתם ✓" : "עדיין לא נחתם"}</span>
            <button
              type="button"
              onClick={handleClearSignature}
              className="min-h-[40px] px-5 rounded-[28px] border border-[#e6dccb] bg-transparent text-[#1f3d2b] font-bold text-[15px] cursor-pointer hover:border-[#a8875a] transition-colors"
            >
              ניקוי חתימה
            </button>
          </div>

          {/* 9. Under 14 */}
          <h2 className="font-bold text-[21px] leading-[1.2] text-[#1f3d2b] mt-[30px] mb-3 pb-2 border-b border-[#e6dccb]">
            למטופל/ת מתחת לגיל 14
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <label className="flex flex-col gap-1 text-[15px]">
              <span>שם ההורה / האפוטרופוס</span>
              <input
                type="text"
                id="guardian_name"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[15px]">
              <span>אישור ההורה (הקלדת שם מלא)</span>
              <input
                type="text"
                id="guardian_signature"
                value={guardianSignature}
                onChange={(e) => setGuardianSignature(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] bg-white border border-[#e6dccb] text-[16px] text-[#2b2b2b] focus:outline-none focus:ring-2 focus:ring-[#a8875a]"
              />
            </label>
          </div>

          {/* 10. Submit buttons */}
          <div className="mt-7 p-4 sm:p-5 rounded-2xl bg-[#f3f6f1] border border-[#1f3d2b]/20 space-y-3">
            <div className="flex items-start gap-2.5 text-[#1f3d2b]">
              <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0" />
              <p className="text-[15px] leading-relaxed">
                <strong>שמירה מאובטחת בתיק המטופל/ת:</strong> לחצו על הכפתור לשמירת ההצהרה (כולל החתימה) ישירות במערכת הקליניקה. בנוסף ניתן לשלוח עותק בוואטסאפ או במייל.
              </p>
            </div>

            {savedToDb ? (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 text-[15px] font-semibold"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  הצהרת הבריאות נשמרה בהצלחה במאגר המאובטח של קליניקת BLOSSOM ✓ לאחר הבדיקה אביבית
                  תשלח אליך אישור תור בוואטסאפ.
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={savingToDb}
                onClick={handleSaveToClinic}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[28px] bg-[#1f3d2b] text-white font-bold text-[18px] cursor-pointer hover:opacity-95 transition-opacity disabled:opacity-60 shadow-md"
              >
                {savingToDb ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>שומר את ההצהרה במאגר...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" />
                    <span>שמירה ושליחה לקליניקה</span>
                  </>
                )}
              </button>
            )}
          </div>

          <p className="text-[14px] text-[#6b6258] mt-5 mb-2">
            אופציונלי — שליחת עותק נוסף ישירות לאביבית:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
            <a
              id="send"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendGuard}
              className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[28px] bg-white text-[#1f3d2b] border-2 border-[#1f3d2b] font-bold text-[16px] no-underline hover:bg-[#f3f6f1] transition-colors"
            >
              1. שליחה בוואטסאפ
            </a>
            <a
              id="sendmail"
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendGuard}
              className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-[28px] bg-white text-[#1f3d2b] border-2 border-[#a8875a] font-bold text-[16px] no-underline hover:bg-[#f8ebe6] transition-colors"
            >
              2. שליחה במייל (Gmail)
            </a>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[14px] text-[#6b6258]">
            <span>משתמשים במייל אחר?</span>
            <button
              type="button"
              onClick={handleCopyForOtherMail}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-[28px] border border-[#e6dccb] bg-white text-[#1f3d2b] font-bold text-[14px] cursor-pointer hover:border-[#a8875a] transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>העתקת ההצהרה למייל</span>
            </button>
            {mailCopiedMsg && (
              <span role="status" className="text-[#1f3d2b] font-medium">
                {mailCopiedMsg}
              </span>
            )}
          </div>

          {errorText && (
            <div ref={errsRef} role="alert" className="text-[#b3261e] text-[15px] font-medium mt-3">
              {errorText}
            </div>
          )}

          <details className="mt-4 text-[15px]">
            <summary className="cursor-pointer font-medium text-[#1f3d2b] hover:text-[#a8875a] transition-colors">
              הצגת הסיכום שיישלח
            </summary>
            <pre className="whitespace-pre-wrap bg-white border border-[#e6dccb] rounded-[10px] p-3 mt-2 text-[14px] leading-[1.5] font-heebo max-h-[320px] overflow-auto">
              {summaryText}
            </pre>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-[28px] border border-[#e6dccb] bg-white text-[#1f3d2b] font-bold text-[14px] cursor-pointer hover:border-[#a8875a] transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>העתקת הסיכום</span>
              </button>
              {summaryCopied && (
                <span className="text-[14px] text-[#1f3d2b] font-medium">הועתק ✓</span>
              )}
            </div>
          </details>
        </form>

        <footer className="mt-9 text-center text-[#a8875a] text-[13px]">
          <p>Blossom · אביבית פדלון – רפואה אינטגרטיבית · אשוח 30, כפר יונה · 052-729-5559</p>
          <p className="mt-3 text-[15px] leading-[1.45] text-[#6b6258]">
            <b>© 2026 אביבית פדלון | BLOSSOM. כל הזכויות שמורות.</b>
            <br />
            אין להעתיק, לשכפל או להפיץ את נוסח הטופס ועיצובו ללא אישור בכתב.
          </p>
        </footer>
      </main>
    </div>
  );
};

export default HealthDeclaration;
