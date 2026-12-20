import { useMemo, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  Download,
  Search,
  MessageCircle,
  Phone,
  Mail,
  Cake,
  MapPin,
  Copy,
  UserPlus,
  Trash2,
  Gift,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import {
  db,
  VIP_MEMBERS_COLLECTION,
  formatHebrewDate,
  type VipMember,
} from "@/lib/firebase";
import {
  buildClientWhatsAppUrl,
  downloadCsvFile,
  formatIsoDateIL,
  isBirthdayThisMonth,
} from "@/lib/clinicUtils";

type VipFilter = "all" | "active" | "birthdays" | "unsubscribed";

interface Props {
  members: VipMember[];
  loading: boolean;
}

const VipMembersAdminTab = ({ members, loading }: Props) => {
  const [filter, setFilter] = useState<VipFilter>("active");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  // Manual add client modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newBirthDate, setNewBirthDate] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [adding, setAdding] = useState(false);

  const stats = useMemo(() => {
    const active = members.filter((m) => m.status === "active");
    const birthdays = active.filter((m) => isBirthdayThisMonth(m.birthDate));
    const withEmail = active.filter((m) => m.email.trim().length > 0);
    return {
      total: members.length,
      active: active.length,
      birthdays: birthdays.length,
      withEmail: withEmail.length,
      unsubscribed: members.length - active.length,
    };
  }, [members]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (filter === "active" && m.status !== "active") return false;
      if (filter === "unsubscribed" && m.status !== "unsubscribed") return false;
      if (filter === "birthdays" && !(m.status === "active" && isBirthdayThisMonth(m.birthDate))) {
        return false;
      }
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.city.toLowerCase().includes(q) ||
        m.interests.some((i) => i.toLowerCase().includes(q)) ||
        m.notes.toLowerCase().includes(q)
      );
    });
  }, [members, filter, search]);

  const handleExportCsv = () => {
    const headers = [
      "שם מלא",
      "טלפון",
      "אימייל",
      "תאריך לידה",
      "יישוב",
      "תחומי עניין",
      "הערות הלקוחה",
      "הערות מנהלת",
      "סטטוס",
      "תאריך הצטרפות",
    ];
    const rows = filtered.map((m) => [
      m.fullName,
      m.phone,
      m.email,
      formatIsoDateIL(m.birthDate),
      m.city,
      m.interests.join(" | "),
      m.notes,
      m.adminNotes || "",
      m.status === "active" ? "פעילה" : "הוסרה",
      formatHebrewDate(m.createdAt),
    ]);
    downloadCsvFile(
      `blossom-vip-community-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
    toast.success("רשימת חברות המועדון הורדה לאקסל (CSV)!");
  };

  const handleCopyAllEmails = async () => {
    const emails = filtered
      .filter((m) => m.status === "active" && m.email.trim())
      .map((m) => m.email.trim());
    if (!emails.length) {
      toast.error("אין כתובות מייל ברשימה הנוכחית.");
      return;
    }
    try {
      await navigator.clipboard.writeText(emails.join(", "));
      toast.success(`הועתקו ${emails.length} כתובות מייל ללוח!`);
    } catch {
      toast.error("לא ניתן היה להעתיק ללוח.");
    }
  };

  const handleAddMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || newPhone.trim().length < 7) {
      toast.error("נא להזין שם מלא וטלפון תקין.");
      return;
    }
    setAdding(true);
    try {
      await addDoc(collection(db, VIP_MEMBERS_COLLECTION), {
        fullName: newName.trim().slice(0, 100),
        phone: newPhone.trim().slice(0, 30),
        email: newEmail.trim().slice(0, 120),
        birthDate: newBirthDate.trim().slice(0, 20),
        city: newCity.trim().slice(0, 80),
        interests: [],
        notes: newNotes.trim().slice(0, 1000),
        marketingConsent: true,
        status: "active",
        createdAt: serverTimestamp(),
      });
      setShowAddModal(false);
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setNewBirthDate("");
      setNewCity("");
      setNewNotes("");
      toast.success("הלקוחה נוספה בהצלחה למאגר המועדון!");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בהוספת הלקוחה.");
    } finally {
      setAdding(false);
    }
  };

  const handleToggleStatus = async (member: VipMember) => {
    setBusyId(member.id);
    const nextStatus = member.status === "active" ? "unsubscribed" : "active";
    try {
      await updateDoc(doc(db, VIP_MEMBERS_COLLECTION, member.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      toast.success(nextStatus === "active" ? "הלקוחה הוחזרה לפעילה." : "הלקוחה סומנה כהוסרה מדיוור.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בעדכון הסטטוס.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveAdminNotes = async (member: VipMember) => {
    const val = notesDraft[member.id] ?? member.adminNotes ?? "";
    setBusyId(member.id);
    try {
      await updateDoc(doc(db, VIP_MEMBERS_COLLECTION, member.id), {
        adminNotes: val.trim().slice(0, 2000),
        updatedAt: serverTimestamp(),
      });
      toast.success("ההערה נשמרה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בשמירת ההערה.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("למחוק את הלקוחה הזו מהמאגר לצמיתות?")) return;
    setBusyId(id);
    try {
      await deleteDoc(doc(db, VIP_MEMBERS_COLLECTION, id));
      toast.success("הרשומה נמחקה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה במחיקה.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">חברות מועדון פעילות</p>
          <p className="text-3xl font-bold text-emerald-700">{stats.active}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">ימי הולדת החודש 🎂</p>
          <p className="text-3xl font-bold text-[#8F6824]">{stats.birthdays}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">עם כתובת אימייל</p>
          <p className="text-3xl font-bold text-primary">{stats.withEmail}</p>
        </div>
        <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
          <p className="text-xs text-muted-foreground mb-1">סה״כ במאגר</p>
          <p className="text-3xl font-bold text-foreground">{stats.total}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["active", "פעילות", stats.active],
              ["birthdays", "🎂 ימי הולדת החודש", stats.birthdays],
              ["all", "הכל", stats.total],
              ["unsubscribed", "הוסרו מדיוור", stats.unsubscribed],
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
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש לפי שם, טלפון, יישוב..."
              className="w-full rounded-full border border-border bg-card pr-9 pl-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold hover:opacity-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>הוספת לקוחה</span>
          </button>
          <button
            type="button"
            onClick={handleCopyAllEmails}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-semibold hover:bg-accent/50"
          >
            <Copy className="w-4 h-4" />
            <span>העתקת מיילים</span>
          </button>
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

      {/* Members List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>טוען חברות מועדון...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground">
          אין חברות מועדון בתצוגה זו.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((m) => {
            const isBusy = busyId === m.id;
            const bday = isBirthdayThisMonth(m.birthDate);
            const waUrl = buildClientWhatsAppUrl(
              m.phone,
              `שלום ${m.fullName} 🌿 כאן אביבית מקליניקת BLOSSOM!`
            );
            const waBdayUrl = buildClientWhatsAppUrl(
              m.phone,
              `מזל טוב ${m.fullName}! 🎂💐\nלכבוד יום ההולדת שלך, מחכה לך מתנת יום הולדת מפנקת ממועדון BLOSSOM VIP! אשמח לתאם לך פינוק בקליניקה 🌿\nאביבית`
            );
            const currentNote = notesDraft[m.id] ?? m.adminNotes ?? "";

            return (
              <article
                key={m.id}
                className={`bg-card border rounded-2xl p-5 shadow-sm space-y-3 ${
                  bday ? "border-[#B8893D] ring-2 ring-[#E5C667]/30" : "border-border/60"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg text-foreground">{m.fullName}</h3>
                      {m.status === "active" ? (
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          חברת VIP פעילה
                        </span>
                      ) : (
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                          הוסרה מדיוור
                        </span>
                      )}
                      {bday && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F2E09E] text-[#122E22]">
                          🎂 יום הולדת החודש!
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 hover:text-primary">
                        <Phone className="w-3.5 h-3.5" />
                        <span dir="ltr">{m.phone}</span>
                      </a>
                      {m.email && (
                        <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 hover:text-primary">
                          <Mail className="w-3.5 h-3.5" />
                          <span dir="ltr">{m.email}</span>
                        </a>
                      )}
                      {m.birthDate && (
                        <span className="inline-flex items-center gap-1">
                          <Cake className="w-3.5 h-3.5 text-[#8F6824]" />
                          {formatIsoDateIL(m.birthDate)}
                        </span>
                      )}
                      {m.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {m.city}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="text-xs text-muted-foreground">
                    הצטרפה: {formatHebrewDate(m.createdAt) || "היום"}
                  </span>
                </div>

                {m.interests.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.interests.map((interest) => (
                      <span
                        key={interest}
                        className="text-xs px-2.5 py-1 rounded-full bg-[#E7ECE5] text-[#1B4332] font-medium"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                )}

                {m.notes && (
                  <p className="text-sm bg-background/80 rounded-xl p-3 border border-border/40">
                    {m.notes}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={currentNote}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="הערות מנהלת על הלקוחה..."
                    className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSaveAdminNotes(m)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold hover:bg-accent/50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>שמירה</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-3.5 py-2 text-sm font-semibold hover:bg-emerald-800"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>וואטסאפ</span>
                    </a>
                  )}
                  {bday && waBdayUrl && (
                    <a
                      href={waBdayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2E09E] text-[#122E22] px-3.5 py-2 text-sm font-bold hover:bg-[#E5C667]"
                    >
                      <Gift className="w-4 h-4" />
                      <span>שליחת מתנת יום הולדת בוואטסאפ</span>
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(m)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-sm font-semibold hover:bg-accent/50"
                  >
                    {m.status === "active" ? "הסרה מדיוור" : "החזרה לפעילה"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(m.id)}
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

      {/* Manual Add Member Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-card rounded-2xl max-w-md w-full p-6 shadow-xl border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-primary mb-4">הוספת לקוחה למאגר המועדון</h2>
            <form onSubmit={handleAddMember} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold mb-1">שם מלא *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">טלפון *</label>
                <input
                  type="tel"
                  required
                  maxLength={30}
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold mb-1">אימייל</label>
                  <input
                    type="email"
                    maxLength={120}
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">תאריך לידה</label>
                  <input
                    type="date"
                    value={newBirthDate}
                    onChange={(e) => setNewBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">יישוב</label>
                <input
                  type="text"
                  maxLength={80}
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">הערות</label>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent/50"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                >
                  {adding ? "שומר..." : "הוספה למאגר"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VipMembersAdminTab;
