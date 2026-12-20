export const CLINIC_LOCATION = "BLOSSOM — אביבית פדלון, אשוח 30, כפר יונה";
export const CLINIC_PHONE_INTL = "972527295559";

export const CLINIC_TREATMENT_OPTIONS: string[] = [
  "ספא ראש יפני (60 / 90 דק׳)",
  "ספא ראש יפני זוגי",
  "טיפול קיצ׳י (30 / 45 דק׳)",
  "עיסוי לימפתי – שיטת BLOSSOM",
  "פרסותרפיה",
  "מדרותרפיה",
  "עיסוי פיסול פנים",
  "עיסוי שוודי",
  "עיסוי איורוודי בשמן שומשום חם",
  "עיסוי קצוות (ראש, ידיים, רגליים)",
  "כוסות רוח / אבנים חמות",
  "סאונת אינפרא אדום רחוק FIR",
  "טיפול חום ממוקד ONETSU",
  "מסע חום משולב (FIR + ONETSU)",
  "סאונד הילינג / קערות טיבטיות",
  "טיפול נשימה ומסע צלילים",
  "דיקור יבש IMS",
  "ייעוץ והתאמת טיפול אישי",
];

export const VIP_INTEREST_OPTIONS: string[] = [
  "ספא ראש יפני וחוויות ספא",
  "עיסוי לימפתי וטיפולי מגע",
  "טיפולי חום (FIR / אונטסו)",
  "סאונד הילינג ונשימה",
  "לונג׳ביטי ואיכות חיים",
  "סדנאות ומפגשי קהילה",
  "טיפולים זוגיים ומתנות",
];

/**
 * Normalize an Israeli phone number into international WhatsApp digits (972...).
 */
export function normalizeIsraeliPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("972")) return digits;
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
}

export function buildClientWhatsAppUrl(rawPhone: string, text: string): string {
  const normalized = normalizeIsraeliPhoneForWhatsApp(rawPhone);
  if (!normalized) return "";
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function formatIsoDateIL(iso?: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

/**
 * Build a Google Calendar event creation URL in Asia/Jerusalem local time.
 */
export function buildGoogleCalendarEventUrl(params: {
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  treatment?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes?: number;
  message?: string;
  adminNotes?: string;
}): string {
  const {
    clientName,
    clientPhone,
    clientEmail,
    treatment,
    date,
    time,
    durationMinutes = 60,
    message,
    adminNotes,
  } = params;

  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date
    : new Date().toISOString().slice(0, 10);
  const safeTime = /^\d{2}:\d{2}$/.test(time) ? time : "10:00";

  const [year, month, day] = safeDate.split("-").map(Number);
  const [hour, minute] = safeTime.split(":").map(Number);

  const startLocal = new Date(year, month - 1, day, hour, minute, 0);
  const endLocal = new Date(startLocal.getTime() + durationMinutes * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(
      d.getHours()
    ).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;

  const title = `BLOSSOM · ${treatment?.trim() || "טיפול"} — ${clientName.trim()}`;

  const detailLines = [
    `מטופל/ת: ${clientName.trim()}`,
    `טלפון: ${clientPhone.trim()}`,
  ];
  if (clientEmail?.trim()) detailLines.push(`אימייל: ${clientEmail.trim()}`);
  if (treatment?.trim()) detailLines.push(`טיפול: ${treatment.trim()}`);
  if (message?.trim()) detailLines.push(`הודעת הלקוח/ה: ${message.trim()}`);
  if (adminNotes?.trim()) detailLines.push(`הערות מנהלת: ${adminNotes.trim()}`);
  detailLines.push("", "נוצר דרך מערכת הניהול של BLOSSOM");

  const search = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(startLocal)}/${fmt(endLocal)}`,
    ctz: "Asia/Jerusalem",
    location: CLINIC_LOCATION,
    details: detailLines.join("\n"),
  });

  if (clientEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
    search.set("add", clientEmail.trim());
  }

  return `https://calendar.google.com/calendar/render?${search.toString()}`;
}

/**
 * Download rows as an Excel-compatible UTF-8 BOM CSV file (supports Hebrew cleanly).
 */
export function downloadCsvFile(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const escapeCell = (value: string | number | boolean | null | undefined) => {
    const str = value == null ? "" : String(value);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ];

  // UTF-8 BOM ensures Microsoft Excel opens Hebrew text without garbled characters
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Check if a YYYY-MM-DD birthDate falls in the current calendar month.
 */
export function isBirthdayThisMonth(birthDate?: string): boolean {
  if (!birthDate) return false;
  const parts = birthDate.split("-");
  if (parts.length !== 3) return false;
  const month = Number(parts[1]);
  if (!month || month < 1 || month > 12) return false;
  return month === new Date().getMonth() + 1;
}
