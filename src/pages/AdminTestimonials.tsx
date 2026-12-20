import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  Check,
  X,
  Pencil,
  Trash2,
  Star,
  LogOut,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Loader2,
  Calendar,
  Users,
  ClipboardCheck,
  MessageSquareHeart,
} from "lucide-react";
import { toast } from "sonner";
import {
  auth,
  db,
  googleProvider,
  ADMIN_EMAIL,
  TESTIMONIALS_COLLECTION,
  APPOINTMENTS_COLLECTION,
  VIP_MEMBERS_COLLECTION,
  HEALTH_DECLARATIONS_COLLECTION,
  formatHebrewDate,
  type Testimonial,
  type TestimonialStatus,
  type Appointment,
  type VipMember,
  type HealthDeclarationRecord,
} from "@/lib/firebase";
import AppointmentsAdminTab from "@/components/admin/AppointmentsAdminTab";
import VipMembersAdminTab from "@/components/admin/VipMembersAdminTab";
import HealthDeclarationsAdminTab from "@/components/admin/HealthDeclarationsAdminTab";

type SectionTab = "appointments" | "vip" | "health" | "testimonials";
type FilterTab = TestimonialStatus | "all";

const STATUS_LABELS: Record<TestimonialStatus, string> = {
  pending: "ממתין לאישור",
  approved: "מאושר באתר",
  rejected: "נדחה",
};

const AdminTestimonials = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string>("");
  const [unauthorizedDomain, setUnauthorizedDomain] = useState(false);

  const [sectionTab, setSectionTab] = useState<SectionTab>("appointments");

  // Firestore feeds
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  const [vipMembers, setVipMembers] = useState<VipMember[]>([]);
  const [loadingVip, setLoadingVip] = useState(false);

  const [healthDeclarations, setHealthDeclarations] = useState<HealthDeclarationRecord[]>([]);
  const [loadingHealth, setLoadingHealth] = useState(false);

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>("pending");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Testimonial edit modal state
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [editName, setEditName] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setTestimonials([]);
        setAppointments([]);
        setVipMembers([]);
        setHealthDeclarations([]);
        setAuthLoading(false);
        return;
      }

      if (currentUser.email !== ADMIN_EMAIL || !currentUser.emailVerified) {
        await signOut(auth);
        setUser(null);
        setAuthError(
          `החשבון ${currentUser.email || ""} אינו מורשה לניהול. יש להתחבר עם ${ADMIN_EMAIL}.`
        );
        setAuthLoading(false);
        return;
      }

      setAuthError("");
      setUnauthorizedDomain(false);
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsub();
  }, []);

  // Subscribe to all 4 clinic collections once admin is signed in
  useEffect(() => {
    if (!user) return;

    setLoadingAppointments(true);
    setLoadingVip(true);
    setLoadingHealth(true);
    setLoadingFeed(true);

    const unsubAppointments = onSnapshot(
      query(collection(db, APPOINTMENTS_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        setAppointments(
          snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Appointment, "id">),
          }))
        );
        setLoadingAppointments(false);
      },
      (err) => {
        console.error("Appointments snapshot error:", err);
        setLoadingAppointments(false);
      }
    );

    const unsubVip = onSnapshot(
      query(collection(db, VIP_MEMBERS_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        setVipMembers(
          snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<VipMember, "id">),
          }))
        );
        setLoadingVip(false);
      },
      (err) => {
        console.error("VIP snapshot error:", err);
        setLoadingVip(false);
      }
    );

    const unsubHealth = onSnapshot(
      query(collection(db, HEALTH_DECLARATIONS_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        setHealthDeclarations(
          snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<HealthDeclarationRecord, "id">),
          }))
        );
        setLoadingHealth(false);
      },
      (err) => {
        console.error("Health snapshot error:", err);
        setLoadingHealth(false);
      }
    );

    const unsubTestimonials = onSnapshot(
      query(collection(db, TESTIMONIALS_COLLECTION), orderBy("createdAt", "desc")),
      (snapshot) => {
        setTestimonials(
          snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Testimonial, "id">),
          }))
        );
        setLoadingFeed(false);
      },
      (err) => {
        console.error("Admin snapshot error:", err);
        toast.error("לא ניתן לטעון את הנתונים. ודאי שהתחברת עם חשבון המנהלת.");
        setLoadingFeed(false);
      }
    );

    return () => {
      unsubAppointments();
      unsubVip();
      unsubHealth();
      unsubTestimonials();
    };
  }, [user]);

  const counts = useMemo(() => {
    const pending = testimonials.filter((t) => t.status === "pending");
    const approved = testimonials.filter((t) => t.status === "approved");
    const rejected = testimonials.filter((t) => t.status === "rejected");
    const avg =
      approved.length > 0
        ? (
            approved.reduce((acc, item) => acc + (Number(item.rating) || 0), 0) /
            approved.length
          ).toFixed(1)
        : "—";

    return {
      pending: pending.length,
      approved: approved.length,
      rejected: rejected.length,
      all: testimonials.length,
      avg,
    };
  }, [testimonials]);

  const badges = useMemo(
    () => ({
      appointments: appointments.filter((a) => a.status === "pending").length,
      vip: vipMembers.filter((m) => m.status === "active").length,
      health: healthDeclarations.filter((h) => h.status === "new").length,
      testimonials: counts.pending,
    }),
    [appointments, vipMembers, healthDeclarations, counts.pending]
  );

  const filteredList = useMemo(() => {
    if (activeTab === "all") return testimonials;
    return testimonials.filter((t) => t.status === activeTab);
  }, [testimonials, activeTab]);

  const handleGoogleSignIn = async () => {
    setAuthError("");
    setUnauthorizedDomain(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err && "code" in err
          ? String((err as { code: unknown }).code)
          : "";
      if (code === "auth/unauthorized-domain") {
        setUnauthorizedDomain(true);
        setAuthError(
          `הדומיין הנוכחי (${window.location.hostname}) עדיין לא מאושר להתחברות Google ב-Firebase. יש להוסיף את הדומיין תחת Authentication > Settings > Authorized domains ב-Firebase Console.`
        );
      } else {
        setAuthError("ההתחברות בוטלה או נכשלה. ודאי שהדפדפן מאפשר חלונות קופצים ונסי שוב.");
      }
    }
  };

  const handleStatusChange = async (id: string, status: TestimonialStatus) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, TESTIMONIALS_COLLECTION, id), {
        status,
        reviewedAt: serverTimestamp(),
        reviewedBy: "BLOSSOM",
        updatedAt: serverTimestamp(),
      });
      toast.success(
        status === "approved"
          ? "הרשמים אושרו ומוצגים עכשיו באתר!"
          : "הרשמים הועברו לנדחו והוסרו מהאתר."
      );
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בעדכון הסטטוס.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("למחוק את הרשמים האלו לצמיתות? לא ניתן לשחזר לאחר המחיקה.")) {
      return;
    }
    setBusyId(id);
    try {
      await deleteDoc(doc(db, TESTIMONIALS_COLLECTION, id));
      toast.success("הרשמים נמחקו לצמיתות.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה במחיקה.");
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (item: Testimonial) => {
    setEditing(item);
    setEditName(item.name);
    setEditRating(item.rating);
    setEditText(item.text);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const trimmedName = editName.trim();
    const trimmedText = editText.trim();
    if (!trimmedName || trimmedText.length < 5) {
      toast.error("נא למלא שם וטקסט של לפחות 5 תווים.");
      return;
    }

    setSavingEdit(true);
    try {
      await updateDoc(doc(db, TESTIMONIALS_COLLECTION, editing.id), {
        name: trimmedName,
        rating: editRating,
        text: trimmedText,
        updatedAt: serverTimestamp(),
      });
      setEditing(null);
      toast.success("השינויים נשמרו בהצלחה.");
    } catch (err) {
      console.error(err);
      toast.error("שגיאה בשמירת השינויים.");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-heebo" dir="rtl">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-card/95 backdrop-blur border-b border-border/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.png"
              alt="BLOSSOM"
              className="w-9 h-9 rounded-lg object-contain bg-background"
            />
            <div>
              <h1 className="text-lg font-bold text-primary leading-tight">
                BLOSSOM — מרכז ניהול קליניקה וקהילה
              </h1>
              <p className="text-xs text-muted-foreground">
                תורים ויומן גוגל · מועדון VIP · הצהרות בריאות · רשמים
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent/50 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>חזרה לאתר</span>
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent/50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>התנתקות</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
        {authLoading ? (
          <div className="flex items-center justify-center py-24 text-muted-foreground gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>טוען...</span>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto mt-10 bg-card border border-border/60 rounded-2xl p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-accent/60 text-primary mx-auto flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-primary mb-2">כניסת מנהלת</h2>
            <p className="text-sm text-muted-foreground mb-6">
              התחברי עם חשבון ה-Google המורשה ({ADMIN_EMAIL}) כדי לנהל תורים, יומן גוגל, חברות מועדון VIP, הצהרות בריאות ורשמים.
            </p>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full rounded-xl bg-primary text-primary-foreground py-3 px-5 font-semibold hover:opacity-95 transition-opacity"
            >
              התחברות עם Google
            </button>

            {authError && (
              <div className="mt-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive p-3.5 text-sm text-right">
                <p>{authError}</p>
                {unauthorizedDomain && (
                  <a
                    href="https://console.firebase.google.com/project/blossom-94a6b/authentication/settings"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2.5 font-semibold underline"
                  >
                    <span>פתיחת הגדרות דומיינים ב-Firebase Console</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Main Section Navigation */}
            <nav
              aria-label="לשוניות ניהול קליניקה"
              className="grid grid-cols-2 lg:grid-cols-4 gap-3"
            >
              {(
                [
                  {
                    key: "appointments",
                    label: "תורים ויומן גוגל",
                    icon: Calendar,
                    badge: badges.appointments,
                    badgeHint: "ממתינים",
                    highlight: badges.appointments > 0,
                  },
                  {
                    key: "vip",
                    label: "מועדון VIP וקהילה",
                    icon: Users,
                    badge: badges.vip,
                    badgeHint: "פעילות",
                    highlight: false,
                  },
                  {
                    key: "health",
                    label: "הצהרות בריאות",
                    icon: ClipboardCheck,
                    badge: badges.health,
                    badgeHint: "חדשות",
                    highlight: badges.health > 0,
                  },
                  {
                    key: "testimonials",
                    label: "רשמים והמלצות",
                    icon: MessageSquareHeart,
                    badge: badges.testimonials,
                    badgeHint: "לאישור",
                    highlight: badges.testimonials > 0,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = sectionTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSectionTab(tab.key)}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-4 text-right border transition-all ${
                      active
                        ? "bg-primary text-primary-foreground border-primary shadow-md"
                        : "bg-card text-foreground border-border/60 hover:bg-accent/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          active ? "text-[#F2E09E]" : "text-primary"
                        }`}
                      />
                      <span className="font-bold text-sm sm:text-base truncate">
                        {tab.label}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : tab.highlight
                            ? "bg-amber-100 text-amber-900"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Active Section Content */}
            {sectionTab === "appointments" && (
              <AppointmentsAdminTab
                appointments={appointments}
                loading={loadingAppointments}
              />
            )}

            {sectionTab === "vip" && (
              <VipMembersAdminTab members={vipMembers} loading={loadingVip} />
            )}

            {sectionTab === "health" && (
              <HealthDeclarationsAdminTab
                declarations={healthDeclarations}
                loading={loadingHealth}
              />
            )}

            {sectionTab === "testimonials" && (
              <div>
                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
                  <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1">ממתינים לאישור</p>
                    <p className="text-3xl font-bold text-amber-600">{counts.pending}</p>
                  </div>
                  <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1">מאושרים באתר</p>
                    <p className="text-3xl font-bold text-emerald-700">{counts.approved}</p>
                  </div>
                  <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1">נדחו / הוסרו</p>
                    <p className="text-3xl font-bold text-rose-700">{counts.rejected}</p>
                  </div>
                  <div className="bg-card border border-border/60 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1">דירוג ממוצע (מאושרים)</p>
                    <p className="text-3xl font-bold text-primary">
                      {counts.avg === "—" ? "—" : `${counts.avg} ★`}
                    </p>
                  </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2 mb-6" role="tablist">
                  {(
                    [
                      ["pending", "ממתינים לאישור", counts.pending],
                      ["approved", "מאושרים באתר", counts.approved],
                      ["rejected", "נדחו", counts.rejected],
                      ["all", "הכל", counts.all],
                    ] as const
                  ).map(([key, label, count]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTab(key)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors border ${
                        activeTab === key
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card text-muted-foreground border-border/60 hover:bg-accent/50"
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          activeTab === key ? "bg-white/20" : "bg-muted"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Testimonials List */}
                {loadingFeed ? (
                  <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>טוען רשמים...</span>
                  </div>
                ) : filteredList.length === 0 ? (
                  <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground">
                    {activeTab === "pending"
                      ? "אין כרגע רשמים הממתינים לאישור."
                      : activeTab === "approved"
                        ? "עדיין לא אושרו רשמים חדשים מהטופס."
                        : activeTab === "rejected"
                          ? "אין רשמים שנדחו."
                          : "עדיין לא נשלחו רשמים למערכת."}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredList.map((item) => {
                      const isBusy = busyId === item.id;
                      const borderAccent =
                        item.status === "pending"
                          ? "border-r-4 border-r-amber-500"
                          : item.status === "approved"
                            ? "border-r-4 border-r-emerald-600"
                            : "border-r-4 border-r-rose-500";
                      const badgeStyle =
                        item.status === "pending"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : item.status === "approved"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-rose-50 text-rose-800 border-rose-200";

                      return (
                        <article
                          key={item.id}
                          className={`bg-card border border-border/60 rounded-2xl p-5 sm:p-6 shadow-sm ${borderAccent}`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-bold text-base text-foreground">
                                  {item.name}
                                </h3>
                                <span
                                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badgeStyle}`}
                                >
                                  {STATUS_LABELS[item.status]}
                                </span>
                                {item.isAnonymous && (
                                  <span className="text-xs text-muted-foreground">• אנונימי</span>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {formatHebrewDate(item.createdAt) || "נשלח כעת"}
                              </p>
                            </div>

                            <div className="inline-flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((value) => (
                                <Star
                                  key={value}
                                  className={`w-4 h-4 ${
                                    value <= item.rating
                                      ? "fill-secondary text-secondary"
                                      : "fill-transparent text-border"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="bg-background/80 rounded-xl p-4 text-sm leading-relaxed whitespace-pre-line mb-4">
                            {item.text}
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {item.status !== "approved" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(item.id, "approved")}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 text-white px-4 py-2 text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-60"
                              >
                                <Check className="w-4 h-4" />
                                <span>אישור לפרסום באתר</span>
                              </button>
                            )}
                            {item.status !== "rejected" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(item.id, "rejected")}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 px-4 py-2 text-sm font-semibold hover:bg-amber-100 transition-colors disabled:opacity-60"
                              >
                                <X className="w-4 h-4" />
                                <span>
                                  {item.status === "approved" ? "הסרה מהאתר" : "דחייה"}
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-background border border-border px-4 py-2 text-sm font-semibold hover:bg-accent/50 transition-colors disabled:opacity-60"
                            >
                              <Pencil className="w-4 h-4" />
                              <span>עריכה</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(item.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 px-4 py-2 text-sm font-semibold hover:bg-rose-100 transition-colors disabled:opacity-60"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>מחיקה לצמיתות</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Edit Testimonial Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="bg-card rounded-2xl max-w-lg w-full p-6 shadow-xl border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-primary mb-4">עריכת רשמים</h2>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-edit-name"
                  className="block text-sm font-semibold mb-1.5"
                >
                  שם המטופלת
                </label>
                <input
                  id="admin-edit-name"
                  type="text"
                  maxLength={80}
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-edit-rating"
                  className="block text-sm font-semibold mb-1.5"
                >
                  דירוג בכוכבים
                </label>
                <select
                  id="admin-edit-rating"
                  value={editRating}
                  onChange={(e) => setEditRating(Number(e.target.value))}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
                >
                  <option value={5}>5 כוכבים</option>
                  <option value={4}>4 כוכבים</option>
                  <option value={3}>3 כוכבים</option>
                  <option value={2}>2 כוכבים</option>
                  <option value={1}>כוכב 1</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-edit-text"
                  className="block text-sm font-semibold mb-1.5"
                >
                  טקסט הרשמים
                </label>
                <textarea
                  id="admin-edit-text"
                  rows={5}
                  minLength={5}
                  maxLength={2000}
                  required
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm resize-y"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent/50"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold hover:opacity-95 disabled:opacity-60"
                >
                  {savingEdit ? "שומר..." : "שמירת שינויים"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTestimonials;
