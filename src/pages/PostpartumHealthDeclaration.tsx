import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Loader2,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { db, HEALTH_DECLARATIONS_COLLECTION } from "@/lib/firebase";
import { getSubmittedQuote } from "@/lib/quoteGate";
import { useHealthAccess } from "@/hooks/useHealthAccess";
import HealthDeclarationGate from "@/components/HealthDeclarationGate";

type YesNoHe = "" | "כן" | "לא";
type ClearanceVal = "" | "התקבל" | "לא נדרש";
type EdemaVal = "" | "0" | "1" | "2" | "3";

const WHATSAPP_NUMBER = "972527295559";
export const POSTPARTUM_TREATMENT_LABEL = "עיסוי לימפתי ופרסוטרפיה אחרי לידה";
export const POSTPARTUM_ID_MARKER = "אחרי-לידה";

const BIRTH_KINDS = ["וגינלית", "קיסרית", "קרע/חתך פרינאום"] as const;

const POSTPARTUM_QUESTIONS: string[] = [
  "נפיחות, כאב, אודם או חום מקומי ברגל אחת בלבד",
  "קרישי דם / פקקת ורידים / תסחיף ריאתי בעבר או במשפחה",
  "נטילת מדללי דם או טיפול נגד קרישה",
  "מחלת לב, אי ספיקת לב או מחלת כליות",
  "יתר לחץ דם / רעלת היריון בהיריון או אחרי הלידה",
  "כאב ראש חזק, שינויי ראייה או נפיחות פתאומית בפנים/ידיים",
  "חום, צמרמורות או זיהום פעיל (כולל פרינאום, שד או פצע)",
  "דימום וגינלי חריג או הפרשה מריחה",
  "דלקת בשד (פטמה כואבת, אזור אדום וחם בשד)",
  "כאב בחזה או קוצר נשימה",
  "דיאסטזיס (ריחוק שרירי הבטן) / בקע",
  "מחלת עור, פצעים או דלקת בעור באזור הטיפול",
  "סרטן פעיל או היסטוריה של סרטן / כריתת בלוטות לימפה",
  "ורידים בולטים, דלקת ורידים או כיבים ברגליים",
  "אסתמה קשה או מחלה כרונית אחרת",
];

const URGENT_QUESTION_NUMBERS = [1, 6, 10];

const pad2 = (n: number) => String(n).padStart(2, "0");

const getTodayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
};

const formatDateIL = (iso: string) => {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
};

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

const buildPdfFileFromCanvas = (canvas: HTMLCanvasElement, patientName: string): File => {
  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  const raw = atob(dataUrl.split(",")[1]);
  const jpegBytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    jpegBytes[i] = raw.charCodeAt(i);
  }
  const w = 595;
  const h = Math.round((595 * canvas.height) / canvas.width);
  const parts: BlobPart[] = [];
  const enc = new TextEncoder();
  let offset = 0;
  const offsets: number[] = [];

  const append = (data: string | Uint8Array) => {
    const bytes = typeof data === "string" ? enc.encode(data) : data;
    parts.push(bytes);
    offset += bytes.length;
  };
  const addObj = (idx: number, content: string) => {
    offsets[idx] = offset;
    append(`${idx} 0 obj\n${content}`);
  };

  append("%PDF-1.4\n");
  addObj(1, "<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
  addObj(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n");
  addObj(
    3,
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>\nendobj\n`
  );
  addObj(
    4,
    `<</Type/XObject/Subtype/Image/Width ${canvas.width}/Height ${canvas.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpegBytes.length}>>\nstream\n`
  );
  append(jpegBytes);
  append("\nendstream\nendobj\n");
  const drawCmd = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  addObj(5, `<</Length ${drawCmd.length}>>\nstream\n${drawCmd}\nendstream\nendobj\n`);
  const xrefOffset = offset;
  append(
    "xref\n0 6\n0000000000 65535 f \n" +
      [1, 2, 3, 4, 5].map((i) => `${String(offsets[i]).padStart(10, "0")} 00000 n \n`).join("") +
      `trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const safeName = patientName.trim().replace(/[^\p{L}\p{N} ]/gu, "") || "מטופלת";
  return new File(parts, `טופס חתום - ${safeName}.pdf`, { type: "application/pdf" });
};

const PostpartumHealthDeclaration = () => {
  const location = useLocation();
  const initialQuote = useMemo(() => getSubmittedQuote(), []);
  const allowed = useHealthAccess(location.search);

  // Personal details (prefilled from submitted quote when available)
  const [name, setName] = useState(initialQuote?.clientName ?? "");
  const [tel, setTel] = useState(initialQuote?.clientPhone ?? "");
  const [age, setAge] = useState("");
  const [formDate, setFormDate] = useState(getTodayIso);
  const [birthDate, setBirthDate] = useState("");
  const [birthKinds, setBirthKinds] = useState<string[]>([]);
  const [nursing, setNursing] = useState(false);
  const [epi, setEpi] = useState<YesNoHe>("");
  const [epiSymptoms, setEpiSymptoms] = useState<YesNoHe>("");

  // 15 postpartum questions
  const [qAnswers, setQAnswers] = useState<Record<number, YesNoHe>>({});
  const [otherDetail, setOtherDetail] = useState("");

  // Additional info
  const [meds, setMeds] = useState("");
  const [allergy, setAllergy] = useState("");
  const [goal, setGoal] = useState("");
  const [info, setInfo] = useState("");
  const [obgynCheck, setObgynCheck] = useState<YesNoHe>("");
  const [clearance, setClearance] = useState<ClearanceVal>("");

  // Therapist-only section
  const [therapistOpen, setTherapistOpen] = useState(false);
  const [bp, setBp] = useState("");
  const [pulse, setPulse] = useState("");
  const [temp, setTemp] = useState("");
  const [edemaRight, setEdemaRight] = useState<EdemaVal>("");
  const [edemaLeft, setEdemaLeft] = useState<EdemaVal>("");

  // Signatures
  const [signedPatient, setSignedPatient] = useState(false);
  const [, setSignedTherapist] = useState(false);

  // Validation & generated output
  const [missingIds, setMissingIds] = useState<Set<string>>(new Set());
  const [errorMsg, setErrorMsg] = useState("");
  const [doneVisible, setDoneVisible] = useState(false);
  const [signedImgUrl, setSignedImgUrl] = useState("");
  const [canWebShare, setCanWebShare] = useState(false);
  const [waClicked, setWaClicked] = useState(false);
  const [smsNote, setSmsNote] = useState("");
  const [smsCopiedLabel, setSmsCopiedLabel] = useState("העתקת הודעת ה-SMS");
  const [linkCopied, setLinkCopied] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);

  // Firebase save state
  const [savingToDb, setSavingToDb] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);
  const savedDocIdRef = useRef<string | null>(null);

  // Refs
  const patientCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const therapistCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const pdfFileRef = useRef<File | null>(null);
  const doneRef = useRef<HTMLDivElement | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const drawingStateRef = useRef<Record<"s1" | "s2", boolean>>({ s1: false, s2: false });

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "הצהרת בריאות – עיסוי לימפתי ופרסוטרפיה אחרי לידה · BLOSSOM";
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Automatically expand therapist section while printing
  useEffect(() => {
    let prevOpen = false;
    const onBeforePrint = () => {
      prevOpen = therapistOpen;
      setTherapistOpen(true);
    };
    const onAfterPrint = () => {
      setTherapistOpen(prevOpen);
    };
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [therapistOpen]);

  const invalidatePrepared = useCallback(() => {
    setDoneVisible(false);
    pdfFileRef.current = null;
  }, []);

  const clearFieldMissing = (id: string) => {
    setMissingIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const flaggedRedQuestions = useMemo(
    () =>
      POSTPARTUM_QUESTIONS.map((_, idx) => idx + 1).filter(
        (n) => n < 11 && qAnswers[n] === "כן"
      ),
    [qAnswers]
  );

  const hasUrgentRedFlag = useMemo(
    () => flaggedRedQuestions.some((n) => URGENT_QUESTION_NUMBERS.includes(n)),
    [flaggedRedQuestions]
  );

  // Canvas pointer handlers (1000x250 internal resolution matching original HTML)
  const getCanvasCoords = (
    e: React.PointerEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * canvas.width) / r.width, ((e.clientY - r.top) * canvas.height) / r.height];
  };

  const handleSigDown =
    (which: "s1" | "s2") => (e: React.PointerEvent<HTMLCanvasElement>) => {
      const c = e.currentTarget;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      drawingStateRef.current[which] = true;
      c.setPointerCapture(e.pointerId);
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#1d2b4f";
      ctx.beginPath();
      const [x, y] = getCanvasCoords(e, c);
      ctx.moveTo(x, y);
    };

  const handleSigMove =
    (which: "s1" | "s2") => (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!drawingStateRef.current[which]) return;
      const c = e.currentTarget;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      const [x, y] = getCanvasCoords(e, c);
      ctx.lineTo(x, y);
      ctx.stroke();
      if (which === "s1") {
        setSignedPatient(true);
        clearFieldMissing("sg1");
      } else {
        setSignedTherapist(true);
      }
    };

  const handleSigUp = (which: "s1" | "s2") => () => {
    if (drawingStateRef.current[which]) {
      invalidatePrepared();
    }
    drawingStateRef.current[which] = false;
  };

  const wipeCanvas = (which: "s1" | "s2") => {
    const c = which === "s1" ? patientCanvasRef.current : therapistCanvasRef.current;
    if (c) {
      const ctx = c.getContext("2d");
      ctx?.clearRect(0, 0, c.width, c.height);
    }
    if (which === "s1") {
      setSignedPatient(false);
    } else {
      setSignedTherapist(false);
    }
    invalidatePrepared();
  };

  const toggleBirthKind = (kind: string) => {
    setBirthKinds((prev) =>
      prev.includes(kind) ? prev.filter((item) => item !== kind) : [...prev, kind]
    );
    invalidatePrepared();
  };

  const fullSummaryText = useMemo(() => {
    const L: string[] = [];
    const add = (k: string, v: string) => {
      if (v) L.push(`*${k}:* ${v}`);
    };
    const nums = POSTPARTUM_QUESTIONS.map((_, idx) => idx + 1);
    const yesNums = nums.filter((n) => qAnswers[n] === "כן");
    const redNums = yesNums.filter((n) => n < 11);

    L.push("*הצהרת בריאות – עיסוי לימפתי ופרסוטרפיה אחרי לידה*");
    if (redNums.length) {
      L.push(`*נדרש בירור רפואי לפני הטיפול (סומן "כן" בשאלות 1–10: ${redNums.join(", ")})*`);
    }
    L.push("");
    add("שם", name.trim());
    add("טלפון", tel.trim());
    add("גיל", age.trim());
    add("תאריך", formatDateIL(formDate));
    add("תאריך הלידה", formatDateIL(birthDate));
    add("סוג לידה", birthKinds.join(", ") || "לא סומן");
    add("מניקה", nursing ? "כן" : "לא סומן");
    add("אפידורל / הרדמה אזורית", epi);
    if (epi === "כן") {
      add(
        "כאב גב, רגישות בדקירה, חוסר תחושה או חולשה ברגליים מאז הלידה",
        epiSymptoms || "לא נענה"
      );
    }

    L.push("", '*סומן "כן":*');
    if (yesNums.length) {
      yesNums.forEach((n) => {
        const extra = n === 15 && otherDetail.trim() ? `: ${otherDetail.trim()}` : "";
        L.push(`${n}. ${POSTPARTUM_QUESTIONS[n - 1]}${extra}`);
      });
    } else {
      L.push("אין");
    }
    const noNums = nums.filter((n) => !yesNums.includes(n));
    if (noNums.length) {
      L.push(`*סומן "לא":* ${noNums.join(", ")}`);
    }

    L.push("");
    add("תרופות ותוספים", meds.trim() || "לא צוין");
    add("אלרגיות", allergy.trim() || "לא צוין");
    add("בדיקה אחרי לידה אצל רופא/ת נשים", obgynCheck || "לא נענה");
    add("אישור לטיפול", clearance || "לא סומן");
    add("מטרת הטיפול", goal.trim());
    add("מידע חשוב לעדכון", info.trim());
    L.push(
      "",
      "נוסח ההצהרה: מילאתי את הטופס בכנות. הוסבר לי הטיפול, ואני יודעת שאני יכולה להפסיק אותו בכל רגע. אני מתחייבת לעדכן על שינוי במצבי הבריאותי.",
      "הטופס החתום יצורף כתמונה בהודעה הבאה."
    );
    return L.join("\n");
  }, [
    name,
    tel,
    age,
    formDate,
    birthDate,
    birthKinds,
    nursing,
    epi,
    epiSymptoms,
    qAnswers,
    otherDetail,
    meds,
    allergy,
    obgynCheck,
    clearance,
    goal,
    info,
  ]);

  const shortSmsText = useMemo(() => {
    const nums = POSTPARTUM_QUESTIONS.map((_, idx) => idx + 1);
    const yesNums = nums.filter((n) => qAnswers[n] === "כן");
    const redNums = yesNums.filter((n) => n < 11);
    return `הצהרת בריאות לעיסוי לימפתי אחרי לידה\nשם: ${name.trim()}\nטלפון: ${tel.trim()}\nסומן "כן" בשאלות: ${
      yesNums.join(", ") || "אין"
    }${redNums.length ? "\nנדרש בירור רפואי לפני הטיפול" : ""}${
      info.trim() ? "\nיש מידע חשוב נוסף בטופס" : ""
    }\nהטופס המלא והחתום בוואטסאפ`;
  }, [name, tel, qAnswers, info]);

  const whatsappUrl = useMemo(
    () => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(fullSummaryText)}`,
    [fullSummaryText]
  );

  const smsUrl = useMemo(
    () => `sms:+${WHATSAPP_NUMBER}?&body=${encodeURIComponent(shortSmsText)}`,
    [shortSmsText]
  );

  const exportPatientSignatureDataUrl = () => {
    const cv = patientCanvasRef.current;
    if (!cv) return "";
    const targetW = 480;
    const targetH = 120;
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

  const drawSignedDocumentCanvas = (): HTMLCanvasElement => {
    const W = 1240;
    const M = 70;
    const FT = "Assistant,Heebo,Arial,sans-serif";
    const HD = '"Frank Ruhl Libre","Times New Roman",serif';

    const c = document.createElement("canvas");
    c.width = W;
    c.height = 5000;
    const x = c.getContext("2d")!;
    let y = 0;

    x.fillStyle = "#ffffff";
    x.fillRect(0, 0, W, 5000);
    x.direction = "rtl";
    x.textAlign = "right";
    x.textBaseline = "alphabetic";

    const R = W - M;
    const A = R - M;
    const setFont = (size: number, bold = false, family = FT) => {
      x.font = `${bold ? 700 : 400} ${size}px ${family}`;
    };

    const wrap = (text: string, maxWidth: number) => {
      const lines: string[] = [];
      for (const paragraph of String(text).split("\n")) {
        let line = "";
        for (let word of paragraph.split(" ")) {
          while (x.measureText(word).width > maxWidth) {
            let k = word.length;
            while (k > 1 && x.measureText(word.slice(0, k)).width > maxWidth) k--;
            if (line) {
              lines.push(line);
              line = "";
            }
            lines.push(word.slice(0, k));
            word = word.slice(k);
          }
          const candidate = line ? `${line} ${word}` : word;
          if (x.measureText(candidate).width > maxWidth) {
            lines.push(line);
            line = word;
          } else {
            line = candidate;
          }
        }
        lines.push(line);
      }
      return lines;
    };

    const para = (
      text: string,
      size = 26,
      bold = false,
      color = "#26352c",
      xPos = R,
      maxWidth = A
    ) => {
      setFont(size, bold);
      x.fillStyle = color;
      for (const line of wrap(text, maxWidth)) {
        y += size * 1.34;
        x.fillText(line, xPos, y);
      }
    };

    const kv = (k: string, v: string) => para(`${k}: ${v || "לא צוין"}`);

    const head = (title: string) => {
      y += 20;
      setFont(33, true, HD);
      x.fillStyle = "#2f4d3c";
      y += 34;
      x.fillText(title, R, y);
      y += 8;
      x.fillStyle = "#d9b870";
      x.fillRect(M, y, A, 2);
      y += 3;
    };

    const logo = logoImgRef.current;
    if (logo && logo.complete && logo.naturalWidth > 0) {
      x.save();
      x.beginPath();
      x.arc(M + 75, 34 + 75, 75, 0, Math.PI * 2);
      x.closePath();
      x.clip();
      x.drawImage(logo, M, 34, 150, 150);
      x.restore();
    }

    y = 84;
    setFont(44, true, HD);
    x.fillStyle = "#2f4d3c";
    x.fillText("הצהרת בריאות", R, y);
    y = 96;
    para("עיסוי לימפתי ופרסוטרפיה אחרי לידה", 30);
    y = 180;

    if (flaggedRedQuestions.length) {
      y += 14;
      x.fillStyle = "#fbe0da";
      x.fillRect(M, y, A, 52);
      const startY = y;
      y += 1;
      para(
        `סומן "כן" בשאלות 1–10 (${flaggedRedQuestions.join(", ")}). נדרש בירור רפואי לפני הטיפול.`,
        27,
        true,
        "#8a1f1f",
        R - 16,
        A - 32
      );
      y = startY + 54;
    }

    head("פרטים אישיים");
    kv("שם", name.trim());
    para(
      `טלפון: ${tel.trim()}   |   גיל: ${age.trim() || "לא צוין"}   |   תאריך: ${formatDateIL(
        formDate
      )}   |   תאריך הלידה: ${formatDateIL(birthDate)}`
    );
    para(
      `סוג לידה: ${birthKinds.join(", ") || "לא סומן"}   |   מניקה: ${
        nursing ? "כן" : "לא סומן"
      }   |   אפידורל / הרדמה אזורית: ${epi}`
    );
    if (epi === "כן") {
      para(
        `כאב גב, רגישות באזור הדקירה, חוסר תחושה או חולשה ברגליים מאז הלידה: ${epiSymptoms}`,
        26,
        epiSymptoms === "כן"
      );
    }

    head("שאלון בריאות");
    POSTPARTUM_QUESTIONS.forEach((questionText, idx) => {
      const n = idx + 1;
      const isYes = qAnswers[n] === "כן";
      const rowTop = y;
      if (isYes) {
        x.fillStyle = "#fbe0da";
        x.fillRect(M, rowTop + 5, A, 37);
      }
      setFont(26, true);
      x.fillStyle = isYes ? "#8a1f1f" : "#2f4d3c";
      x.fillText(isYes ? "כן" : "לא", M + 60, y + 34);
      x.fillStyle = "#80621f";
      x.fillText(String(n), R - 8, y + 34);
      const lineText =
        questionText + (n === 15 && isYes && otherDetail.trim() ? `: ${otherDetail.trim()}` : "");
      para(lineText, 26, isYes, isYes ? "#8a1f1f" : "#26352c", R - 56, A - 150);
      y += 6;
    });

    head("מידע נוסף");
    kv("תרופות ותוספים קבועים", meds.trim());
    kv("אלרגיות", allergy.trim());
    kv("מטרת הטיפול / תלונה עיקרית", goal.trim());
    if (info.trim()) {
      para(`מידע חשוב לעדכון: ${info.trim()}`, 26, true);
    }
    para(
      `בדיקה אחרי לידה אצל רופא/ת נשים: ${obgynCheck || "לא נענה"}   |   אישור לטיפול: ${
        clearance || "לא סומן"
      }`
    );

    head("הצהרה");
    para(
      "מילאתי את הטופס בכנות. הוסבר לי הטיפול, ואני יודעת שאני יכולה להפסיק אותו בכל רגע. אני מתחייבת לעדכן על שינוי במצבי הבריאותי."
    );

    y += 12;
    setFont(26, true);
    x.fillStyle = "#26352c";
    x.fillText("חתימת מטופלת:", R, y + 80);
    if (patientCanvasRef.current) {
      x.drawImage(patientCanvasRef.current, R - 200 - 560, y, 560, 140);
    }
    x.fillStyle = "#26352c";
    x.fillRect(R - 200 - 560, y + 142, 560, 2);
    y += 165;
    para(
      "© 2026 אביבית פדלון | BLOSSOM. כל הזכויות שמורות. אין להעתיק, לשכפל או להפיץ ללא אישור בכתב.",
      22,
      false,
      "#56645b"
    );
    y += 30;

    const out = document.createElement("canvas");
    out.width = W;
    out.height = Math.ceil(y);
    out.getContext("2d")!.drawImage(c, 0, 0);
    return out;
  };

  const saveDeclarationToFirebase = async () => {
    if (savedDocIdRef.current) return true;
    const signatureDataUrl = exportPatientSignatureDataUrl();
    if (!signatureDataUrl || signatureDataUrl.length < 20) {
      return false;
    }

    const medPositiveAnswers: string[] = [];
    let medNoCount = 0;
    POSTPARTUM_QUESTIONS.forEach((q, idx) => {
      const n = idx + 1;
      const ans = qAnswers[n];
      if (ans === "כן") {
        const extra = n === 15 && otherDetail.trim() ? `: ${otherDetail.trim()}` : "";
        const prefix = n <= 10 ? "[בירור רפואי] " : "";
        medPositiveAnswers.push(`${prefix}${n}. ${q}${extra}`);
      } else if (ans === "לא") {
        medNoCount += 1;
      }
    });
    if (epi === "כן" && epiSymptoms === "כן") {
      medPositiveAnswers.push("תסמינים לאחר אפידורל / הרדמה אזורית מאז הלידה: כן");
    }

    setSavingToDb(true);
    try {
      const docRef = await addDoc(collection(db, HEALTH_DECLARATIONS_COLLECTION), {
        fullName: name.trim().slice(0, 120),
        idNumber: POSTPARTUM_ID_MARKER,
        birthDate: birthDate.trim().slice(0, 20),
        phone: tel.trim().slice(0, 30),
        address: age.trim() ? `גיל: ${age.trim()}`.slice(0, 200) : "",
        email: "",
        emergencyContact: "",
        treatments: [POSTPARTUM_TREATMENT_LABEL],
        medPositiveAnswers: medPositiveAnswers.slice(0, 30),
        medNoCount,
        medsAnswer: meds.trim() ? "yes" : "no",
        medsDetail: meds.trim().slice(0, 1000),
        heatSelected: "no",
        heatDetails: "",
        dryNeedlingSelected: "no",
        dryNeedlingAgree: false,
        agree: true,
        photoConsent: "no",
        signName: name.trim().slice(0, 120),
        signDate: (formDate || getTodayIso()).trim().slice(0, 20),
        signatureDataUrl,
        guardianName: "",
        guardianSignature: "",
        summaryText: fullSummaryText.slice(0, 12000),
        status: "new",
        createdAt: serverTimestamp(),
      });
      savedDocIdRef.current = docRef.id;
      setSavedToDb(true);
      toast.success("הצהרת הבריאות נשמרה בהצלחה בתיק שלך בקליניקה!");
      return true;
    } catch (err) {
      console.error("Failed to save postpartum health declaration:", err);
      toast.error("לא ניתן היה לשמור אוטומטית במאגר. ניתן לשלוח ישירות בוואטסאפ וב-SMS.");
      return false;
    } finally {
      setSavingToDb(false);
    }
  };

  const validateMissing = (): string[] => {
    const miss: string[] = [];
    if (!name.trim()) miss.push("field-name");
    if (tel.trim().length < 7) miss.push("field-tel");
    if (!birthDate.trim()) miss.push("field-birth");
    if (!epi) {
      miss.push("field-epi");
    } else if (epi === "כן" && !epiSymptoms) {
      miss.push("field-epi2");
    }
    POSTPARTUM_QUESTIONS.forEach((_, idx) => {
      if (!qAnswers[idx + 1]) miss.push(`r${idx + 1}`);
    });
    if (!signedPatient) miss.push("sg1");
    return miss;
  };

  const handlePrepareSignedForm = async () => {
    const miss = validateMissing();
    if (miss.length > 0) {
      setMissingIds(new Set(miss));
      setErrorMsg(
        miss.length === 1
          ? "נשאר פרט אחד להשלמה. הוא מסומן בוורוד."
          : `נשארו ${miss.length} פרטים להשלמה. הם מסומנים בוורוד.`
      );
      window.setTimeout(() => {
        document.getElementById(miss[0])?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 20);
      return;
    }

    setMissingIds(new Set());
    setErrorMsg("");
    if (!formDate) setFormDate(getTodayIso());

    try {
      await Promise.all(
        ['400 26px Assistant', '700 26px Assistant', '700 44px "Frank Ruhl Libre"'].map((q) =>
          document.fonts.load(q, "אב")
        )
      );
    } catch {
      // font loading fallback is fine
    }

    const docCanvas = drawSignedDocumentCanvas();
    setSignedImgUrl(docCanvas.toDataURL("image/jpeg", 0.9));
    const file = buildPdfFileFromCanvas(docCanvas, name);
    pdfFileRef.current = file;

    let shareSupported = false;
    try {
      shareSupported =
        window.self === window.top &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] });
    } catch {
      shareSupported = false;
    }
    setCanWebShare(shareSupported);
    setWaClicked(false);
    setSmsNote("");
    setSmsCopiedLabel("העתקת הודעת ה-SMS");
    setDoneVisible(true);

    // Save securely to Firebase in the background
    void saveDeclarationToFirebase();

    window.setTimeout(() => {
      doneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleNativeShare = async () => {
    const file = pdfFileRef.current;
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") {
        setCanWebShare(false);
      }
    }
  };

  const handleDownloadPdf = () => {
    const file = pdfFileRef.current;
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSmsClick = async () => {
    const copied = await copyTextFallback(shortSmsText);
    setSmsNote(
      copied
        ? "לא נפתח SMS? ההודעה כבר הועתקה. פתחי את אפליקציית ההודעות, הדביקי ושלחי למספר 052-7295559."
        : "לא נפתח SMS? שלחי הודעה למספר 052-7295559."
    );
  };

  const handleCopySms = async () => {
    const ok = await copyTextFallback(shortSmsText);
    setSmsCopiedLabel(ok ? "ההודעה הועתקה ✓" : "ההעתקה לא הצליחה");
  };

  const handlePrint = () => {
    setTherapistOpen(true);
    window.setTimeout(() => window.print(), 80);
  };

  const handleClearForm = () => {
    if (!clearArmed) {
      setClearArmed(true);
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        setClearArmed(false);
      }, 4000);
      return;
    }
    if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    setClearArmed(false);
    setName("");
    setTel("");
    setAge("");
    setFormDate(getTodayIso());
    setBirthDate("");
    setBirthKinds([]);
    setNursing(false);
    setEpi("");
    setEpiSymptoms("");
    setQAnswers({});
    setOtherDetail("");
    setMeds("");
    setAllergy("");
    setGoal("");
    setInfo("");
    setObgynCheck("");
    setClearance("");
    setBp("");
    setPulse("");
    setTemp("");
    setEdemaRight("");
    setEdemaLeft("");
    wipeCanvas("s1");
    wipeCanvas("s2");
    setMissingIds(new Set());
    setErrorMsg("");
    setDoneVisible(false);
    setSavedToDb(false);
    savedDocIdRef.current = null;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopyPageLink = async () => {
    const url = `${window.location.origin}/health/postpartum?direct=1`;
    const ok = await copyTextFallback(url);
    if (ok) {
      setLinkCopied(true);
      toast.success("הקישור הישיר להצהרת הבריאות אחרי לידה הועתק!");
      window.setTimeout(() => setLinkCopied(false), 3000);
    } else {
      toast.error("לא ניתן היה להעתיק את הקישור");
    }
  };

  if (!allowed) {
    return <HealthDeclarationGate formTitle="הצהרת בריאות לנשים אחרי לידה" />;
  }

  const missClass = (id: string) =>
    missingIds.has(id) ? "bg-[#fde3dc] rounded-[12px] ring-4 ring-[#fde3dc]" : "";

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#fbeee9] text-[#26352c] text-[18px] leading-[1.5] overflow-x-clip print:bg-white print:text-[11pt]"
      style={{ fontFamily: "Assistant, Heebo, Arial, sans-serif" }}
    >
      {/* Top Navigation Bar (hidden on print) */}
      <div className="sticky top-0 z-30 bg-[#2f4d3c]/95 backdrop-blur border-b border-white/15 print:hidden">
        <div className="max-w-[780px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f4e6dc] hover:text-[#d9b870] transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה לאתר BLOSSOM</span>
            </Link>
            <span className="text-white/25">|</span>
            <Link
              to="/health/general"
              className="text-xs sm:text-sm font-medium text-[#d9b870] hover:text-white transition-colors"
            >
              מעבר להצהרת בריאות כללית
            </Link>
          </div>
          <button
            type="button"
            onClick={handleCopyPageLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#d9b870]/50 bg-white/10 text-xs sm:text-sm font-medium text-white hover:bg-white/20 transition-colors"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#d9b870]" />
                <span>הקישור הועתק!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#d9b870]" />
                <span>העתקת קישור להצהרה</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="bg-[#2f4d3c] text-white px-5 pt-8 pb-[84px] text-center print:bg-transparent print:text-[#2f4d3c] print:pb-3 print:border-b-2 print:border-[#b08a3e]">
        <img
          ref={logoImgRef}
          src="/blossom-seal.webp"
          alt="Blossom – Avivit Fadlon"
          className="w-[152px] h-[152px] sm:w-[168px] sm:h-[168px] rounded-full mx-auto object-cover print:w-[86px] print:h-[86px]"
          style={{ boxShadow: "0 0 0 4px #2f4d3c, 0 0 0 6px #d9b870" }}
        />
        <h1 className="font-frank font-bold text-[30px] sm:text-[42px] leading-[1.12] mt-[22px] mb-2.5 max-w-[17em] mx-auto">
          הצהרת בריאות לעיסוי לימפתי ופרסוטרפיה אחרי לידה
        </h1>
        <p className="m-0 text-[19px] text-[#f4e6dc] print:text-[#56645b]">
          אנא מלאי את הפרטים בעיון והחזירי את הטופס לפני מועד הטיפול
        </p>
      </header>

      <form
        onSubmit={(e) => e.preventDefault()}
        noValidate
        autoComplete="off"
        className="max-w-[780px] -mt-[56px] mx-auto px-3.5 pb-10 print:mt-0 print:px-0"
      >
        {/* Section 1: Personal Details */}
        <section className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm print:shadow-none print:rounded-none print:p-2">
          <h2 className="font-frank font-bold text-[27px] leading-[1.12] text-[#2f4d3c] mb-4">
            פרטים אישיים
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label id="field-name" className={`block font-bold ${missClass("field-name")}`}>
              <span>שם *</span>
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldMissing("field-name");
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>

            <label id="field-tel" className={`block font-bold ${missClass("field-tel")}`}>
              <span>טלפון *</span>
              <input
                type="tel"
                autoComplete="tel"
                dir="ltr"
                style={{ textAlign: "right" }}
                value={tel}
                onChange={(e) => {
                  setTel(e.target.value);
                  clearFieldMissing("field-tel");
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>

            <label className="block font-bold">
              <span>גיל</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>

            <label className="block font-bold">
              <span>תאריך מילוי הטופס</span>
              <input
                type="date"
                value={formDate}
                onChange={(e) => {
                  setFormDate(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>

            <label
              id="field-birth"
              className={`block font-bold sm:col-span-2 ${missClass("field-birth")}`}
            >
              <span>תאריך הלידה *</span>
              <small className="block font-normal text-[#56645b] text-[16px] leading-[1.3]">
                מועד הלידה של התינוק/ת
              </small>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  clearFieldMissing("field-birth");
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className="font-bold">
              סוג לידה <small className="font-normal text-[#56645b]">(אפשר לסמן יותר מאחד)</small>
            </legend>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {BIRTH_KINDS.map((kind) => {
                const checked = birthKinds.includes(kind);
                return (
                  <label key={kind} className="relative inline-flex cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBirthKind(kind)}
                      className="sr-only"
                    />
                    <span
                      className={`min-h-[48px] min-w-[62px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                        checked
                          ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                          : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                      }`}
                    >
                      {kind}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="font-bold">הנקה</legend>
            <div className="flex flex-wrap gap-2.5 mt-2">
              <label className="relative inline-flex cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={nursing}
                  onChange={(e) => {
                    setNursing(e.target.checked);
                    invalidatePrepared();
                  }}
                  className="sr-only"
                />
                <span
                  className={`min-h-[48px] min-w-[62px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                    nursing
                      ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                      : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                  }`}
                >
                  מניקה
                </span>
              </label>
            </div>
          </fieldset>

          <fieldset id="field-epi" className={`mt-5 ${missClass("field-epi")}`}>
            <legend className="font-bold">האם קיבלת אפידורל / הרדמה אזורית? *</legend>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {(["כן", "לא"] as const).map((opt) => {
                const checked = epi === opt;
                return (
                  <label key={opt} className="relative inline-flex cursor-pointer select-none">
                    <input
                      type="radio"
                      name="epi"
                      value={opt}
                      checked={checked}
                      onChange={() => {
                        setEpi(opt);
                        if (opt === "לא") setEpiSymptoms("");
                        clearFieldMissing("field-epi");
                        invalidatePrepared();
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`min-h-[48px] min-w-[68px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                        checked
                          ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                          : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                      }`}
                    >
                      {opt}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {epi === "כן" && (
            <fieldset id="field-epi2" className={`mt-5 ${missClass("field-epi2")}`}>
              <legend className="font-bold">
                האם יש מאז הלידה כאב גב, רגישות באזור הדקירה, חוסר תחושה או חולשה ברגליים? *
              </legend>
              <div className="flex flex-wrap gap-2.5 mt-2">
                {(["כן", "לא"] as const).map((opt) => {
                  const checked = epiSymptoms === opt;
                  return (
                    <label key={opt} className="relative inline-flex cursor-pointer select-none">
                      <input
                        type="radio"
                        name="epis"
                        value={opt}
                        checked={checked}
                        onChange={() => {
                          setEpiSymptoms(opt);
                          clearFieldMissing("field-epi2");
                          invalidatePrepared();
                        }}
                        className="sr-only"
                      />
                      <span
                        className={`min-h-[48px] min-w-[68px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                          checked
                            ? opt === "כן"
                              ? "bg-[#a8473f] border-[#a8473f] text-white"
                              : "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                            : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                        }`}
                      >
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
        </section>

        {/* Section 2: 15-Question Medical Questionnaire */}
        <section className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm print:shadow-none print:rounded-none print:p-2">
          <h2 className="font-frank font-bold text-[27px] leading-[1.12] text-[#2f4d3c] mb-4">
            שאלון בריאות
          </h2>
          <div>
            {POSTPARTUM_QUESTIONS.map((qText, idx) => {
              const n = idx + 1;
              const val = qAnswers[n] ?? "";
              const rowId = `r${n}`;
              return (
                <div
                  key={n}
                  id={rowId}
                  role="radiogroup"
                  aria-labelledby={`t${n}`}
                  className={`grid grid-cols-[26px_minmax(0,1fr)] sm:grid-cols-[30px_minmax(0,1fr)_auto] gap-x-2.5 gap-y-2 items-center py-3 ${
                    idx > 0 ? "border-t border-[#e6d3c8]" : ""
                  } ${missClass(rowId)}`}
                >
                  <b className="text-[#80621f] text-[20px]">{n}</b>
                  <span id={`t${n}`}>{qText}</span>
                  <div className="col-start-2 sm:col-start-3 flex gap-2 flex-nowrap">
                    {(["כן", "לא"] as const).map((opt) => {
                      const checked = val === opt;
                      return (
                        <label key={opt} className="relative inline-flex cursor-pointer select-none">
                          <input
                            type="radio"
                            name={`q${n}`}
                            value={opt}
                            checked={checked}
                            onChange={() => {
                              setQAnswers((prev) => ({ ...prev, [n]: opt }));
                              clearFieldMissing(rowId);
                              invalidatePrepared();
                            }}
                            className="sr-only"
                          />
                          <span
                            className={`min-h-[48px] min-w-[76px] sm:min-w-[62px] px-4 py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                              checked
                                ? opt === "כן"
                                  ? "bg-[#a8473f] border-[#a8473f] text-white"
                                  : "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                                : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                            }`}
                          >
                            {opt}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {n === 15 && val === "כן" && (
                    <label className="col-start-2 col-span-full block font-bold mt-1">
                      <span>פירוט</span>
                      <input
                        type="text"
                        value={otherDetail}
                        onChange={(e) => {
                          setOtherDetail(e.target.value);
                          invalidatePrepared();
                        }}
                        className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          {flaggedRedQuestions.length > 0 && (
            <div
              role="status"
              className="mt-4 p-4 rounded-[14px] bg-[#fbe0da] text-[#5f1717] space-y-2 print:hidden"
            >
              <p className="m-0">
                <b>סימנת &quot;כן&quot; באחת השאלות 1–10.</b> נדרש בירור רפואי לפני הטיפול.
              </p>
              {hasUrgentRedFlag && (
                <p className="m-0">
                  אם התסמין קיים עכשיו, אל תחכי לטיפול: פני מיד לבדיקה רפואית. בכאב בחזה או קוצר
                  נשימה חייגי{" "}
                  <a href="tel:101" className="font-bold underline">
                    101
                  </a>
                  .
                </p>
              )}
            </div>
          )}
        </section>

        {/* Section 3: Additional Information */}
        <section className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm print:shadow-none print:rounded-none print:p-2">
          <h2 className="font-frank font-bold text-[27px] leading-[1.12] text-[#2f4d3c] mb-4">
            מידע נוסף
          </h2>
          <div className="grid grid-cols-1 gap-4">
            <label className="block font-bold">
              <span>תרופות ותוספים קבועים</span>
              <textarea
                rows={2}
                value={meds}
                onChange={(e) => {
                  setMeds(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] resize-y focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>
            <label className="block font-bold">
              <span>אלרגיות</span>
              <textarea
                rows={1}
                value={allergy}
                onChange={(e) => {
                  setAllergy(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] resize-y focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>
            <label className="block font-bold">
              <span>מטרת הטיפול / תלונה עיקרית</span>
              <textarea
                rows={2}
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] resize-y focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>
            <label className="block font-bold">
              <span>מידע חשוב שתרצי לעדכן אותי</span>
              <small className="block font-normal text-[#56645b] text-[16px] leading-[1.3]">
                כל דבר נוסף שכדאי שאדע לפני הטיפול
              </small>
              <textarea
                rows={3}
                value={info}
                onChange={(e) => {
                  setInfo(e.target.value);
                  invalidatePrepared();
                }}
                className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] resize-y focus:outline-none focus:ring-2 focus:ring-[#b08a3e]"
              />
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className="font-bold">האם בוצעה בדיקה אחרי לידה אצל רופא/ת נשים?</legend>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {(["כן", "לא"] as const).map((opt) => {
                const checked = obgynCheck === opt;
                return (
                  <label key={opt} className="relative inline-flex cursor-pointer select-none">
                    <input
                      type="radio"
                      name="check"
                      value={opt}
                      checked={checked}
                      onChange={() => {
                        setObgynCheck(opt);
                        invalidatePrepared();
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`min-h-[48px] min-w-[68px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                        checked
                          ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                          : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                      }`}
                    >
                      {opt}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="font-bold">אישור לטיפול</legend>
            <div className="flex flex-wrap gap-2.5 mt-2">
              {(["התקבל", "לא נדרש"] as const).map((opt) => {
                const checked = clearance === opt;
                return (
                  <label key={opt} className="relative inline-flex cursor-pointer select-none">
                    <input
                      type="radio"
                      name="ok"
                      value={opt}
                      checked={checked}
                      onChange={() => {
                        setClearance(opt);
                        invalidatePrepared();
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`min-h-[48px] min-w-[82px] px-[18px] py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                        checked
                          ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                          : "bg-white border-[#c9b3a6] text-[#26352c] hover:border-[#b08a3e]"
                      }`}
                    >
                      {opt}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Section 4: Declaration & Patient Signature */}
        <section className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm print:shadow-none print:rounded-none print:p-2">
          <h2 className="font-frank font-bold text-[27px] leading-[1.12] text-[#2f4d3c] mb-4">
            הצהרה
          </h2>
          <p className="m-0">
            מילאתי את הטופס בכנות. הוסבר לי הטיפול, ואני יודעת שאני יכולה להפסיק אותו בכל רגע.
            אני מתחייבת לעדכן על שינוי במצבי הבריאותי.
          </p>
          <div id="sg1" className={`mt-5 ${missClass("sg1")}`}>
            <div className="flex items-center justify-between font-bold">
              <span>חתימת מטופלת *</span>
              <button
                type="button"
                onClick={() => wipeCanvas("s1")}
                className="text-[#2f4d3c] font-semibold text-[17px] underline min-h-[44px] px-2 cursor-pointer print:hidden"
              >
                ניקוי חתימה
              </button>
            </div>
            <canvas
              ref={patientCanvasRef}
              width={1000}
              height={250}
              aria-label="אזור לחתימת מטופלת"
              onPointerDown={handleSigDown("s1")}
              onPointerMove={handleSigMove("s1")}
              onPointerUp={handleSigUp("s1")}
              onPointerCancel={handleSigUp("s1")}
              className="block w-full aspect-[4/1] mt-1.5 bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] touch-none cursor-crosshair"
            />
          </div>
        </section>

        {/* Section 5: Actions & Signed Export (hidden on print) */}
        <section className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm grid gap-3 text-center print:hidden">
          {errorMsg && (
            <div role="alert" className="text-[#9c2b2b] font-bold text-[18px]">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={handlePrepareSignedForm}
            disabled={savingToDb}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[58px] rounded-[30px] bg-[#2f4d3c] text-white border-2 border-[#2f4d3c] font-bold text-[20px] cursor-pointer hover:opacity-95 transition-opacity disabled:opacity-60"
          >
            {savingToDb ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>מכין ושומר את הטופס החתום...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>הכנת הטופס החתום ושליחה לאביבית</span>
              </>
            )}
          </button>

          {doneVisible && (
            <div
              ref={doneRef}
              className="grid gap-3.5 border-y border-[#e6d3c8] py-5 text-center"
            >
              <h2 className="font-frank font-bold text-[27px] text-[#2f4d3c] m-0">
                הטופס החתום מוכן
              </h2>

              {savedToDb && (
                <div
                  role="status"
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 text-[15px] font-semibold"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>
                    הצהרת הבריאות נשמרה בהצלחה בתיק שלך בקליניקת BLOSSOM ✓ לאחר הבדיקה אביבית תשלח
                    אליך אישור תור בוואטסאפ.
                  </span>
                </div>
              )}

              {canWebShare ? (
                <>
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="w-full grid place-items-center min-h-[58px] rounded-[30px] bg-[#2f4d3c] text-white border-2 border-[#2f4d3c] font-bold text-[20px] cursor-pointer"
                  >
                    שליחת הטופס החתום
                  </button>
                  <p className="m-0 text-[18px] text-[#26352c]">
                    בחלון שייפתח בחרי <b>וואטסאפ</b> (לא &quot;הודעות&quot;), ואז את אביבית.
                  </p>
                </>
              ) : (
                <p className="m-0 text-[18px] text-[#26352c]">
                  <b>שלב 1:</b> לחצי לחיצה ארוכה על התמונה (או הורידי כ-PDF) ושמרי אותה בטלפון.
                </p>
              )}

              {signedImgUrl && (
                <img
                  src={signedImgUrl}
                  alt="הטופס המלא והחתום"
                  className="w-full border-[1.5px] border-[#c9b3a6] rounded-[8px]"
                />
              )}

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-[28px] border-[1.5px] border-[#2f4d3c] bg-white text-[#2f4d3c] font-bold text-[17px] cursor-pointer hover:bg-[#fbeee9]/50 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>הורדת הטופס החתום כ-PDF</span>
              </button>

              <p className="m-0 text-[18px] text-[#26352c]">
                <b>{canWebShare ? "לא הצליח?" : "שלב 2:"}</b> שלחי לאביבית <b>בשתי הדרכים</b>, אחת
                אחרי השנייה:
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaClicked(true)}
                className="grid place-items-center min-h-[58px] rounded-[30px] bg-[#167a43] text-white font-bold text-[20px] no-underline hover:opacity-95 transition-opacity"
              >
                {waClicked ? "✓ 1. וואטסאפ נפתח" : "1. וואטסאפ לאביבית"}
              </a>

              <p className="m-0 text-[#56645b] text-[16px]">
                שלחי את ההודעה המוכנה וצרפי את התמונה/PDF ששמרת. אחר כך חזרי לכאן ל-SMS.
              </p>

              <a
                href={smsUrl}
                onClick={handleSmsClick}
                className={`grid place-items-center min-h-[58px] rounded-[30px] font-bold text-[20px] no-underline transition-colors ${
                  waClicked
                    ? "bg-[#167a43] text-white"
                    : "bg-white text-[#2f4d3c] border-2 border-[#2f4d3c]"
                }`}
              >
                {waClicked ? "2. עכשיו שלחי גם SMS" : "2. SMS לאביבית"}
              </a>

              {smsNote && (
                <p role="status" className="m-0 text-[17px] text-[#26352c]">
                  {smsNote}
                </p>
              )}

              <button
                type="button"
                onClick={handleCopySms}
                className="text-[#2f4d3c] font-semibold text-[17px] underline min-h-[44px] px-2 cursor-pointer"
              >
                {smsCopiedLabel}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="w-full grid place-items-center min-h-[58px] rounded-[30px] bg-transparent text-[#2f4d3c] border-2 border-[#2f4d3c] font-bold text-[20px] cursor-pointer hover:bg-[#2f4d3c]/5 transition-colors"
          >
            הדפסה או שמירה כ-PDF
          </button>

          <p className="m-0 text-[#56645b] text-[15px]">
            הפרטים נשמרים בסודיות מלאה במאגר המאובטח של קליניקת BLOSSOM בלבד.
          </p>

          <button
            type="button"
            onClick={handleClearForm}
            className="text-[#2f4d3c] font-semibold text-[17px] underline min-h-[44px] px-2 cursor-pointer"
          >
            {clearArmed ? "למחוק את כל התשובות? לחצי שוב לאישור" : "ניקוי הטופס"}
          </button>
        </section>

        {/* Therapist-Only Collapsible Section */}
        <details
          open={therapistOpen}
          onToggle={(e) => setTherapistOpen(e.currentTarget.open)}
          className="bg-[#fffdfb] rounded-[20px] p-[22px] sm:p-[26px] mb-[18px] shadow-sm print:shadow-none print:rounded-none print:p-2"
        >
          <summary className="font-frank font-bold text-[23px] text-[#2f4d3c] cursor-pointer min-h-[44px] leading-[44px]">
            למילוי המטפלת
          </summary>

          <div className="mt-3">
            <b>מדדים לפני טיפול (לא חובה)</b>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              <label className="block font-bold">
                <span>לחץ דם</span>
                <input
                  type="text"
                  dir="ltr"
                  style={{ textAlign: "right" }}
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px]"
                />
              </label>
              <label className="block font-bold">
                <span>דופק</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={pulse}
                  onChange={(e) => setPulse(e.target.value)}
                  className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px]"
                />
              </label>
              <label className="block font-bold">
                <span>חום</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={temp}
                  onChange={(e) => setTemp(e.target.value)}
                  className="block w-full min-h-[50px] mt-1.5 px-3 py-2.5 font-normal text-[#26352c] bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px]"
                />
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className="font-bold">הערכת בצקת, ימין (0–3)</legend>
              <div className="flex flex-wrap gap-2.5 mt-2">
                {(["0", "1", "2", "3"] as const).map((opt) => {
                  const checked = edemaRight === opt;
                  return (
                    <label key={opt} className="relative inline-flex cursor-pointer select-none">
                      <input
                        type="radio"
                        name="er"
                        value={opt}
                        checked={checked}
                        onChange={() => setEdemaRight(opt)}
                        className="sr-only"
                      />
                      <span
                        className={`min-h-[48px] min-w-[62px] px-4 py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                          checked
                            ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                            : "bg-white border-[#c9b3a6] text-[#26352c]"
                        }`}
                      >
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="font-bold">הערכת בצקת, שמאל (0–3)</legend>
              <div className="flex flex-wrap gap-2.5 mt-2">
                {(["0", "1", "2", "3"] as const).map((opt) => {
                  const checked = edemaLeft === opt;
                  return (
                    <label key={opt} className="relative inline-flex cursor-pointer select-none">
                      <input
                        type="radio"
                        name="el"
                        value={opt}
                        checked={checked}
                        onChange={() => setEdemaLeft(opt)}
                        className="sr-only"
                      />
                      <span
                        className={`min-h-[48px] min-w-[62px] px-4 py-2 grid place-items-center border-[1.5px] rounded-[24px] font-semibold transition-colors ${
                          checked
                            ? "bg-[#2f4d3c] border-[#2f4d3c] text-white"
                            : "bg-white border-[#c9b3a6] text-[#26352c]"
                        }`}
                      >
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5">
              <div className="flex items-center justify-between font-bold">
                <span>חתימת מטפלת</span>
                <button
                  type="button"
                  onClick={() => wipeCanvas("s2")}
                  className="text-[#2f4d3c] font-semibold text-[17px] underline min-h-[44px] px-2 cursor-pointer print:hidden"
                >
                  ניקוי חתימה
                </button>
              </div>
              <canvas
                ref={therapistCanvasRef}
                width={1000}
                height={250}
                aria-label="אזור לחתימת מטפלת"
                onPointerDown={handleSigDown("s2")}
                onPointerMove={handleSigMove("s2")}
                onPointerUp={handleSigUp("s2")}
                onPointerCancel={handleSigUp("s2")}
                className="block w-full aspect-[4/1] mt-1.5 bg-white border-[1.5px] border-[#c9b3a6] rounded-[12px] touch-none cursor-crosshair"
              />
            </div>

            <p className="border-t border-[#e6d3c8] pt-3.5 mt-5 mb-0 text-[16px]">
              <b className="text-[#9c2b2b]">הערה למטפלת:</b> כל &quot;כן&quot; בשאלות 1–10 מחייב
              בירור רפואי לפני הטיפול. בנפיחות חד־צדדית ברגל יש לשלול פקקת לפני עבודה על הרגל או
              שימוש בפרסוטרפיה.
            </p>
          </div>
        </details>
      </form>

      <footer className="max-w-[780px] mx-auto px-5 pb-7 text-center text-[16px] leading-[1.45] text-[#56645b]">
        <b>© 2026 אביבית פדלון | BLOSSOM. כל הזכויות שמורות.</b>
        <br />
        אין להעתיק, לשכפל או להפיץ את נוסח הטופס ועיצובו ללא אישור בכתב.
      </footer>
    </div>
  );
};

export default PostpartumHealthDeclaration;
