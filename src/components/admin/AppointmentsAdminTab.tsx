import { useMemo, useState } from "react";
import {
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  CalendarPlus,
  Check,
  X,
  Trash2,
  MessageCircle,
  Phone,
  Mail,
  Download,
  Search,
  Clock,
  Calendar,
  Save,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import {
  db,
  APPOINTMENTS_COLLECTION,
  formatHebrewDateTime,
  type Appointment,
  type AppointmentStatus,
} from "@/lib/firebase";
import {
  buildClientWhatsAppUrl,
  buildGoogleCalendarEventUrl,
  downloadCsvFile,
  formatIsoDateIL,
} from "@/lib/clinicUtils";

type FilterStatus = AppointmentStatus | "all";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "ממתין לתיאום",
  scheduled: "שובץ ביומן",
  completed: "בוצע",
  cancelled: "בוטל",
};

const STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  scheduled: "bg-emerald-50 text-emerald-800 border-emerald-200",
  completed: "bg-sky-50 text-sky-800 border-sky-200",
  cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

const SOURCE_LABELS: Record<string, string> = {
  whatsapp: "וואטסאפ + אתר",
  email: "מייל + אתר",
  website: "טופס אתר",
};

interface Props {
  appointments: Appointment[];
  loading: boolean;
}

const getTodayIso = () => new Date().toISOString().slice(0, 10);

const AppointmentsAdminTab = ({ appointments, loading }: Props) => {
  const [filter, setFilter] = useState<FilterStatus>("pending");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Per-item draft scheduling fields
  const [drafts, setDrafts] = useState<
    Record<string, { date: string; time: string; duration: number; notes: string }>
  >({});

  const getDraft = (item: Appointment) => {
    const existing = drafts[item.id];
    if (existing) return existing;
    return {
      date: item.scheduledDate || item.preferredDate || getTodayIso(),
      time: item.scheduledTime || item.preferredTime || "10:00",
      duration: item.durationMinutes || 60,
      notes: item.adminNotes || "",
    };
  };

  const updateDraft = (
    item: Appointment,
    patch: Partial<{ date: string; time: string; duration: number; notes: string }>
  ) => {
    const current = getDraft(item);
    setDrafts((prev) => ({
      ...prev,
      [item.id]: { ...current, ...patch },
    }));
  };

  const counts = useMemo(() => {
    return {
      pending: appointments.filter((a) => a.status === "pending").length,
      scheduled: appointments.filter((a) => a.status === "scheduled").length,
      completed: appointments.filter((a) => a.status === "completed").length,
      cancelled: appointments.filter((a) => a.status === "cancelled").length,
      all: appointments.length,
    };
  }, [appointments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.treatment.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [appointments, filter, search]);

  const handleScheduleInGoogleCalendar = async (item: Appointment) => {
    const draft = getDraft(item);
    if (!draft.date || !draft.time) {
      toast.error("נא לבחור תאריך ושעה לפני השיבוץ ביומן.");
      return;
    }

    const calendarUrl = buildGoogleCalendarEventUrl({
      clientName: item.name,
      clientPhone: item.phone,
      clientEmail: item.email,
      treatment: item.treatment,
      date: draft.date,
      time: draft.time,
      durationMinutes: draft.duration,
      message: item.message,
      adminNotes: draft.notes,
    });

    window.open(calendarUrl, "_blank", "noopener,noreferrer");

    setBusyId(item.id);
    try {
      await updateDoc(doc(db, APPOINTMENTS_COLLECTION, item.id), {
        status: "scheduled",
        scheduledDate: draft.date.slice(0, 20),
        scheduledTime: draft.time.slice(0, 10),
        durationMinutes: draft.duration,
        adminNotes: draft.notes.trim().slice(0, 2000),
        calendarAddedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      toast.success("נפתח יומן גוגל עם פרטי התור והסטטוס עודכן ל׳שובץ ביומן׳!");
    } catch (err) {
      console.error(err);
      toast.error("יומן גוגל נפתח, אך אירעה שגיאה בעדכון הסטטוס במערכת.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (item: Appointment) => {
    const draft = getDraft(item);
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, APPOINTMENTS_COLLECTION, item.id), {
        scheduledDate: draft.date.slice(0, 20),
        scheduledTime: draft.time.slice(0, 10),
        durationMinutes: draft.duration,
        adminNotes: draft.notes.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      toast.success("הפרטים וההערות נשמרו.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בשמירת ההערות.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, APPOINTMENTS_COLLECTION, id), {
        status,
        updatedAt: serverTimestamp(),
      });
      toast.success(`הסטטוס עודכן ל: ${STATUS_LABELS[status]}`);
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בעדכון הסטטוס.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("למחוק את בקשת התור הזו לצמיתות?")) return;
    setBusyId(id);
    try {
      await deleteDoc(doc(db, APPOINTMENTS_COLLECTION, id));
      toast.success("הרשומה נמחקה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה במחיקה.");
    } finally {
      setBusyId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "שם מלא",
      "טלפון",
      "אימייל",
      "טיפול מבוקש",
      "תאריך מועדף",
      "שעה מועדפת",
      "תאריך שנקבע",
      "שעה שנקבעה",
      "משך (דקות)",
      "סטטוס",
      "הודעת לקוח/ה",
      "הערות מנהלת",
      "תאריך פנייה",
    ];
    const rows = filtered.map((a) => [
      a.name,
      a.phone,
      a.email,
      a.treatment,
      formatIsoDateIL(a.preferredDate),
      a.preferredTime,
      formatIsoDateIL(a.scheduledDate),
      a.scheduledTime || "",
      a.durationMinutes || "",
      STATUS_LABELS[a.status],
      a.message,
      a.adminNotes || "",
      formatHebrewDateTime(a.createdAt),
    ]);
    downloadCsvFile(`blossom-appointments-${getTodayIso()}.csv`, headers, rows);
    toast.success("קובץ האקסל (CSV) הורד בהצלחה!");
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">ממתינים לתיאום</p>
          <p className="text-3xl font-bold text-amber-600">{counts.pending}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">שובצו ביומן גוגל</p>
          <p className="text-3xl font-bold text-emerald-700">{counts.scheduled}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">טיפולים שבוצעו</p>
          <p className="text-3xl font-bold text-sky-700">{counts.completed}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">סה״כ פניות</p>
          <p className="text-3xl font-bold text-primary">{counts.all}</p>
        </div>
      </div>

      {/* Filters & Search & Export */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["pending", "ממתינים", counts.pending],
              ["scheduled", "שובצו ביומן", counts.scheduled],
              ["completed", "בוצעו", counts.completed],
              ["cancelled", "בוטלו", counts.cancelled],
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
              placeholder="חיפוש לפי שם, טלפון או טיפול..."
              className="w-full rounded-full border border-border bg-card pr-9 pl-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-background px-4 py-2 text-sm font-semibold text-primary hover:bg-accent/50 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>ייצוא לאקסל</span>
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>טוען בקשות לתורים...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground">
          אין בקשות לתורים בתצוגה זו.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const draft = getDraft(item);
            const isBusy = busyId === item.id;
            const confirmMsg = `שלום ${item.name}, התור שלך בקליניקת BLOSSOM${
              item.treatment ? ` (${item.treatment})` : ""
            } אושר ושובץ ליום ${formatIsoDateIL(draft.date)} בשעה ${draft.time}.\nכתובת: אשוח 30, כפר יונה.\nאם טרם מילאת הצהרת בריאות, ניתן למלא כאן לפני ההגעה:\nhttps://www.avivitfadlon.com/health\nמחכה לראותך, אביבית 🌿`;
            const waConfirmUrl = buildClientWhatsAppUrl(item.phone, confirmMsg);

            return (
              <article
                key={item.id}
                className="bg-card border border-border/60 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
              >
                {/* Top info row */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg text-foreground">{item.name}</h3>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[item.status]}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {SOURCE_LABELS[item.source] || item.source}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <a href={`tel:${item.phone}`} className="inline-flex items-center gap-1 hover:text-primary">
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{item.phone}</span>
                      </a>
                      {item.email && (
                        <a href={`mailto:${item.email}`} className="inline-flex items-center gap-1 hover:text-primary">
                          <Mail className="w-3.5 h-3.5" />
                          <span dir="ltr">{item.email}</span>
                        </a>
                      )}
                      <span>נשלח: {formatHebrewDateTime(item.createdAt) || "כעת"}</span>
                    </div>
                  </div>

                  {item.treatment && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-accent/70 text-primary px-3 py-1.5 text-sm font-semibold">
                      <Calendar className="w-4 h-4" />
                      {item.treatment}
                    </span>
                  )}
                </div>

                {/* Preferred date/time & message */}
                {(item.preferredDate || item.preferredTime || item.message) && (
                  <div className="bg-background/80 rounded-xl p-3.5 text-sm space-y-1.5 border border-border/40">
                    {(item.preferredDate || item.preferredTime) && (
                      <p className="font-medium text-primary flex items-center gap-2 flex-wrap">
                        <Clock className="w-4 h-4" />
                        <span>
                          בקשת הלקוח/ה: {formatIsoDateIL(item.preferredDate) || "ללא תאריך"}{" "}
                          {item.preferredTime ? `בשעה ${item.preferredTime}` : ""}
                        </span>
                      </p>
                    )}
                    {item.message && (
                      <p className="text-foreground whitespace-pre-line">{item.message}</p>
                    )}
                  </div>
                )}

                {/* Google Calendar Scheduling Box */}
                <div className="rounded-xl bg-[#f3f6f1] border border-[#1B4332]/15 p-4 space-y-3">
                  <p className="text-xs font-bold text-[#1B4332]">
                    שיבוץ ביומן Google Calendar (עריכת מועד סופי):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                      <span>תאריך</span>
                      <input
                        type="date"
                        value={draft.date}
                        onChange={(e) => updateDraft(item, { date: e.target.value })}
                        className="rounded-lg border border-border bg-white px-2.5 py-2 text-sm text-foreground"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                      <span>שעה</span>
                      <input
                        type="time"
                        value={draft.time}
                        onChange={(e) => updateDraft(item, { time: e.target.value })}
                        className="rounded-lg border border-border bg-white px-2.5 py-2 text-sm text-foreground"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
                      <span>משך הטיפול</span>
                      <select
                        value={draft.duration}
                        onChange={(e) => updateDraft(item, { duration: Number(e.target.value) })}
                        className="rounded-lg border border-border bg-white px-2.5 py-2 text-sm text-foreground"
                      >
                        <option value={30}>30 דקות</option>
                        <option value={45}>45 דקות</option>
                        <option value={60}>60 דקות</option>
                        <option value={75}>75 דקות</option>
                        <option value={90}>90 דקות</option>
                        <option value={120}>120 דקות</option>
                      </select>
                    </label>
                    <div className="flex items-end">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleScheduleInGoogleCalendar(item)}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1B4332] text-white px-3 py-2 text-sm font-bold hover:opacity-95 transition-opacity disabled:opacity-60 shadow-sm"
                      >
                        <CalendarPlus className="w-4 h-4 shrink-0" />
                        <span>שבץ ביומן גוגל</span>
                      </button>
                    </div>
                  </div>

                  {/* Admin notes */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={draft.notes}
                      onChange={(e) => updateDraft(item, { notes: e.target.value })}
                      placeholder="הערות מנהלת פנימיות (למשל: שילמה מקדמה, ביקשה שמן לבנדר)..."
                      className="flex-1 rounded-lg border border-border bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveNotes(item)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-2 text-xs font-semibold hover:bg-accent/50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>שמירת הערה</span>
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {waConfirmUrl && (
                    <a
                      href={waConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>שליחת אישור תור בוואטסאפ</span>
                    </a>
                  )}
                  {item.status !== "completed" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(item.id, "completed")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 text-sky-900 border border-sky-200 px-3.5 py-2 text-sm font-semibold hover:bg-sky-100 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>סמן כבוצע</span>
                    </button>
                  )}
                  {item.status !== "cancelled" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleStatusChange(item.id, "cancelled")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 px-3.5 py-2 text-sm font-semibold hover:bg-amber-100 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span>ביטול תור</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 px-3.5 py-2 text-sm font-semibold hover:bg-rose-100 transition-colors"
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
    </div>
  );
};

export default AppointmentsAdminTab;
