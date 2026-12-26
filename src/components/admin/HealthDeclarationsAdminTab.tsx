import { useMemo, useState } from "react";
import {
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  AlertTriangle,
  Baby,
  CalendarCheck,
  Check,
  Copy,
  Download,
  Eye,
  Loader2,
  MessageCircle,
  Phone,
  Printer,
  Save,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  db,
  HEALTH_DECLARATIONS_COLLECTION,
  formatHebrewDateTime,
  type HealthDeclarationRecord,
  type HealthDeclarationStatus,
} from "@/lib/firebase";
import {
  buildClientWhatsAppUrl,
  downloadCsvFile,
  formatIsoDateIL,
} from "@/lib/clinicUtils";
import {
  POSTPARTUM_ID_MARKER,
  POSTPARTUM_TREATMENT_LABEL,
} from "@/pages/PostpartumHealthDeclaration";

type FilterStatus = HealthDeclarationStatus | "all";
type FormKindFilter = "all" | "general" | "postpartum";

const isPostpartumRecord = (d: HealthDeclarationRecord) =>
  d.idNumber === POSTPARTUM_ID_MARKER ||
  d.treatments.includes(POSTPARTUM_TREATMENT_LABEL);

interface Props {
  declarations: HealthDeclarationRecord[];
  loading: boolean;
}

const HealthDeclarationsAdminTab = ({ declarations, loading }: Props) => {
  const [filter, setFilter] = useState<FilterStatus>("new");
  const [kindFilter, setKindFilter] = useState<FormKindFilter>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<HealthDeclarationRecord | null>(null);
  const [modalNotes, setModalNotes] = useState("");

  const counts = useMemo(() => {
    const fresh = declarations.filter((d) => d.status === "new").length;
    const reviewed = declarations.filter((d) => d.status === "reviewed").length;
    const withAlerts = declarations.filter(
      (d) => d.medPositiveAnswers.length > 0 || d.medsAnswer === "yes"
    ).length;
    return {
      new: fresh,
      reviewed,
      withAlerts,
      all: declarations.length,
    };
  }, [declarations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return declarations.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      const postpartum = isPostpartumRecord(item);
      if (kindFilter === "postpartum" && !postpartum) return false;
      if (kindFilter === "general" && postpartum) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.idNumber.toLowerCase().includes(q) ||
        item.treatments.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [declarations, filter, kindFilter, search]);

  const openModal = (record: HealthDeclarationRecord) => {
    setSelected(record);
    setModalNotes(record.adminNotes || "");
  };

  const handleMarkStatus = async (id: string, status: HealthDeclarationStatus) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, HEALTH_DECLARATIONS_COLLECTION, id), {
        status,
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status } : null));
      }
      toast.success(status === "reviewed" ? "ההצהרה סומנה כנבדקה." : "ההצהרה הוחזרה לחדשה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בעדכון הסטטוס.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setBusyId(selected.id);
    try {
      await updateDoc(doc(db, HEALTH_DECLARATIONS_COLLECTION, selected.id), {
        adminNotes: modalNotes.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      setSelected((prev) => (prev ? { ...prev, adminNotes: modalNotes.trim() } : null));
      toast.success("ההערות נשמרו בתיק המטופלת.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בשמירת ההערות.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("למחוק את הצהרת הבריאות הזו לצמיתות?")) return;
    setBusyId(id);
    try {
      await deleteDoc(doc(db, HEALTH_DECLARATIONS_COLLECTION, id));
      if (selected?.id === id) setSelected(null);
      toast.success("ההצהרה נמחקה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה במחיקה.");
    } finally {
      setBusyId(null);
    }
  };

  const handlePrintDeclaration = (record: HealthDeclarationRecord) => {
    const win = window.open("", "_blank", "width=850,height=900");
    if (!win) {
      toast.error("הדפדפן חסם את חלון ההדפסה.");
      return;
    }
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    win.document.write(`<!doctype html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>הצהרת בריאות — ${esc(record.fullName)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1f2937; padding: 32px; line-height: 1.6; }
    h1 { color: #1B4332; border-bottom: 2px solid #B8893D; padding-bottom: 8px; }
    pre { white-space: pre-wrap; font-family: inherit; background: #faf8f5; padding: 16px; border-radius: 10px; border: 1px solid #e5ddd0; }
    .sig { margin-top: 20px; border: 1px solid #d4c8b8; padding: 12px; display: inline-block; border-radius: 10px; background: #fff; }
    .sig img { max-width: 360px; max-height: 160px; display: block; }
  </style>
</head>
<body>
  <h1>הצהרת בריאות והסכמה לטיפול · BLOSSOM</h1>
  <pre>${esc(record.summaryText)}</pre>
  ${
    record.adminNotes
      ? `<p><strong>הערות מנהלת:</strong> ${esc(record.adminNotes)}</p>`
      : ""
  }
  <div class="sig">
    <div><strong>חתימת המטופל/ת (${esc(record.signName)} · ${esc(formatIsoDateIL(record.signDate))}):</strong></div>
    <img src="${record.signatureDataUrl}" alt="חתימה" />
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`);
    win.document.close();
  };

  const handleExportCsv = () => {
    const headers = [
      "שם מלא",
      "תעודת זהות",
      "טלפון",
      "אימייל",
      "תאריך לידה",
      "טיפולים",
      "סעיפים רפואיים חיוביים",
      "תרופות קבועות",
      "אישור צילום",
      "תאריך חתימה",
      "סטטוס",
      "הערות מנהלת",
    ];
    const rows = filtered.map((d) => [
      d.fullName,
      d.idNumber,
      d.phone,
      d.email,
      formatIsoDateIL(d.birthDate),
      d.treatments.join(" | "),
      d.medPositiveAnswers.join(" ; "),
      d.medsAnswer === "yes" ? `כן: ${d.medsDetail}` : "לא",
      d.photoConsent === "yes" ? "כן" : "לא",
      formatIsoDateIL(d.signDate),
      d.status === "reviewed" ? "נבדקה" : "חדשה",
      d.adminNotes || "",
    ]);
    downloadCsvFile(
      `blossom-health-declarations-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
    toast.success("טבלת הצהרות הבריאות הורדה בהצלחה!");
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">הצהרות חדשות לבדיקה</p>
          <p className="text-3xl font-bold text-amber-600">{counts.new}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">נבדקו</p>
          <p className="text-3xl font-bold text-emerald-700">{counts.reviewed}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">כוללות סעיף רפואי / תרופות</p>
          <p className="text-3xl font-bold text-rose-700">{counts.withAlerts}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">סה״כ הצהרות שמורות</p>
          <p className="text-3xl font-bold text-primary">{counts.all}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["new", "חדשות", counts.new],
                ["reviewed", "נבדקו", counts.reviewed],
                ["all", "הכל", counts.all],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors border ${
                  filter === key
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border/60 hover:bg-accent/50"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    filter === key ? "bg-white/20" : "bg-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="חיפוש לפי שם, ת.ז. או טלפון..."
                className="w-full rounded-full border border-border bg-card pr-9 pl-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-background px-4 py-2 text-sm font-semibold text-primary hover:bg-accent/50 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>ייצוא לאקסל</span>
            </button>
          </div>
        </div>

        {/* Form Type Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">סוג הצהרה:</span>
          {(
            [
              ["all", "כל הסוגים"],
              ["general", "הצהרה כללית"],
              ["postpartum", "אחרי לידה"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setKindFilter(key)}
              className={`rounded-full px-3 py-1 text-xs font-semibold border transition-colors ${
                kindFilter === key
                  ? "bg-secondary text-secondary-foreground border-secondary"
                  : "bg-background text-muted-foreground border-border/60 hover:bg-accent/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>טוען הצהרות בריאות...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground">
          אין הצהרות בריאות בתצוגה זו.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isBusy = busyId === item.id;
            const postpartum = isPostpartumRecord(item);
            const hasMedicalFlags =
              item.medPositiveAnswers.length > 0 || item.medsAnswer === "yes";
            const waUrl = buildClientWhatsAppUrl(
              item.phone,
              `שלום ${item.fullName}, קיבלתי את הצהרת הבריאות שלך ב-BLOSSOM. תודה רבה!`
            );
            const waConfirmAppointmentUrl = buildClientWhatsAppUrl(
              item.phone,
              `שלום ${item.fullName} 🌸\nקיבלתי ובדקתי את הצהרת הבריאות שלך ב-BLOSSOM — התור שלך מאושר! מחכה לראותך בקליניקה (אשוח 30, כפר יונה).`
            );

            return (
              <article
                key={item.id}
                className={`bg-card border rounded-2xl p-5 shadow-sm space-y-3 ${
                  item.status === "new"
                    ? "border-r-4 border-r-amber-500 border-border/60"
                    : "border-r-4 border-r-emerald-600 border-border/60"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg text-foreground">{item.fullName}</h3>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                          item.status === "new"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {item.status === "new" ? "חדשה לבדיקה" : "נבדקה ✓"}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                          postpartum
                            ? "bg-pink-50 text-pink-900 border-pink-200"
                            : "bg-sage-light/70 text-primary border-primary/20"
                        }`}
                      >
                        {postpartum && <Baby className="w-3.5 h-3.5" />}
                        {postpartum ? "אחרי לידה" : "הצהרה כללית"}
                      </span>
                      {hasMedicalFlags && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          יש סעיפים רפואיים לשים לב
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span>{postpartum ? "טופס ייעודי אחרי לידה" : `ת.ז.: ${item.idNumber}`}</span>
                      <a href={`tel:${item.phone}`} className="inline-flex items-center gap-1 hover:text-primary">
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{item.phone}</span>
                      </a>
                      <span>נחתמה: {formatIsoDateIL(item.signDate)}</span>
                      <span>התקבלה: {formatHebrewDateTime(item.createdAt) || "כעת"}</span>
                    </div>
                  </div>
                </div>

                {/* Selected treatments */}
                <div className="flex flex-wrap gap-1.5">
                  {item.treatments.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-2.5 py-1 rounded-full bg-accent text-primary font-semibold"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Highlight medical flags */}
                {hasMedicalFlags && (
                  <div className="rounded-xl bg-rose-50/80 border border-rose-200 p-3.5 text-sm text-rose-950 space-y-1">
                    <p className="font-bold text-xs text-rose-800">דגשים רפואיים מתוך ההצהרה:</p>
                    {item.medPositiveAnswers.map((line, i) => (
                      <p key={i}>• {line}</p>
                    ))}
                    {item.medsAnswer === "yes" && (
                      <p>• תרופות קבועות: {item.medsDetail || "כן"}</p>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-95"
                  >
                    <Eye className="w-4 h-4" />
                    <span>צפייה בהצהרה המלאה והחתימה</span>
                  </button>
                  {item.status !== "reviewed" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMarkStatus(item.id, "reviewed")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800"
                    >
                      <Check className="w-4 h-4" />
                      <span>סימון כנבדקה</span>
                    </button>
                  )}
                  {waConfirmAppointmentUrl && (
                    <a
                      href={waConfirmAppointmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#b08a3e] text-white px-3.5 py-2 text-sm font-semibold hover:bg-[#9c7832] transition-colors"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      <span>שליחת אישור תור בוואטסאפ</span>
                    </a>
                  )}
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-semibold hover:bg-accent/50"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>וואטסאפ</span>
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 px-3.5 py-2 text-sm font-semibold hover:bg-rose-100"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>מחיקה</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full Declaration Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-border space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <h2 className="text-xl font-bold text-primary">
                  הצהרת בריאות — {selected.fullName}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isPostpartumRecord(selected)
                    ? "הצהרת בריאות לנשים אחרי לידה"
                    : `ת.ז.: ${selected.idNumber}`}{" "}
                  · טלפון: {selected.phone} · תאריך חתימה: {formatIsoDateIL(selected.signDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-full hover:bg-muted"
                aria-label="סגירה"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <pre className="whitespace-pre-wrap font-heebo text-sm leading-relaxed bg-background/90 border border-border/60 rounded-xl p-4">
              {selected.summaryText}
            </pre>

            {/* Handwritten Signature */}
            <div className="space-y-2">
              <p className="text-sm font-bold text-primary">
                חתימה דיגיטלית ({selected.signName} · {formatIsoDateIL(selected.signDate)}):
              </p>
              <div className="inline-block rounded-xl border border-border bg-white p-3">
                <img
                  src={selected.signatureDataUrl}
                  alt={`חתימה של ${selected.fullName}`}
                  className="max-w-full max-h-40 object-contain"
                />
              </div>
            </div>

            {/* Admin Notes */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-primary">
                הערות קליניות / מנהלת (פרטי)
              </label>
              <textarea
                rows={3}
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
                placeholder="הוסיפי הערות פנימיות למעקב קליני..."
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintDeclaration(selected)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>הדפסה / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(selected.summaryText);
                    toast.success("טקסט ההצהרה הועתק ללוח!");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-semibold hover:bg-accent/50"
                >
                  <Copy className="w-4 h-4" />
                  <span>העתקת טקסט</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-background text-primary px-4 py-2 text-sm font-semibold hover:bg-accent/50"
                >
                  <Save className="w-4 h-4" />
                  <span>שמירת הערות</span>
                </button>
                {selected.status !== "reviewed" && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => handleMarkStatus(selected.id, "reviewed")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800"
                  >
                    <Check className="w-4 h-4" />
                    <span>סימון כנבדקה</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthDeclarationsAdminTab;
