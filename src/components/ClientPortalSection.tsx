import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  Gift,
  Lock,
  Share2,
  Check,
  MessageCircle,
  Users,
  CheckCircle2,
  User,
  Phone,
  Mail,
  Cake,
  MapPin,
  Loader2,
  Send,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";
import { db, VIP_MEMBERS_COLLECTION } from "@/lib/firebase";
import { VIP_INTEREST_OPTIONS } from "@/lib/clinicUtils";

const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/HGdDZmehaap0lVR6UuXFuh";
const WHATSAPP_CONFIRM_URL = `https://wa.me/972527295559?text=${encodeURIComponent(
  "שלום אביבית, שלחתי עכשיו את הפרטים להצטרפות למועדון הלקוחות VIP של BLOSSOM! אשמח לאישור ההצטרפות."
)}`;

const benefits = [
  {
    icon: ShieldCheck,
    title: "דיסקרטיות ופרטיות",
    description:
      "כל המידע שתשתפי נשמר במאגר מאובטח ומשמש אך ורק לצורך התאמת הטיפול והשירות עבורך.",
    cardClass: "bg-[#E7ECE5]/85 border-[#1B4332]/10",
    iconClass: "text-[#1B4332]",
  },
  {
    icon: HeartHandshake,
    title: "התאמה אישית ומדויקת",
    description:
      "הנתונים מאפשרים לנו להבין את הצרכים שלך לעומק ולבנות עבורך תהליך ריפוי מדויק.",
    cardClass: "bg-[#F2E7D5]/85 border-[#B8893D]/15",
    iconClass: "text-[#8F6824]",
  },
  {
    icon: Gift,
    title: "הטבות ועדכונים בלעדיים",
    description:
      "חברות במאגר הלקוחות מזכה בעדכונים ראשונים על סדרות טיפולים, סדנאות, מתנת יום הולדת והטבות חודשיות.",
    cardClass: "bg-[#F3E3DE]/85 border-[#B8893D]/15",
    iconClass: "text-[#8F6824]",
  },
];

const ClientPortalSection = () => {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [city, setCity] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const vipGroupRef = useRef<HTMLDivElement | null>(null);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      toast.error("נא להזין שם מלא.");
      return;
    }
    if (trimmedPhone.length < 7) {
      toast.error("נא להזין מספר טלפון תקין.");
      return;
    }
    if (!marketingConsent) {
      toast.error("יש לסמן אישור לקבלת עדכונים והטבות כדי להצטרף למועדון.");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, VIP_MEMBERS_COLLECTION), {
        fullName: trimmedName.slice(0, 100),
        phone: trimmedPhone.slice(0, 30),
        email: email.trim().slice(0, 120),
        birthDate: birthDate.trim().slice(0, 20),
        city: city.trim().slice(0, 80),
        interests: interests.slice(0, 15),
        notes: notes.trim().slice(0, 1000),
        marketingConsent: true,
        status: "active",
        createdAt: serverTimestamp(),
      });

      setHasSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setBirthDate("");
      setCity("");
      setInterests([]);
      setNotes("");
      toast.success("נרשמת בהצלחה למועדון BLOSSOM VIP!");
      window.setTimeout(() => {
        vipGroupRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    } catch (err) {
      console.error("Failed to join VIP club:", err);
      toast.error("אירעה שגיאה בשמירת הפרטים. נסי שוב בעוד רגע.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySectionLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#client-portal`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement("input");
        tempInput.value = shareUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      toast.success("הקישור לטופס הועתק ללוח בהצלחה!");
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      toast.error("לא ניתן היה להעתיק את הקישור");
    }
  };

  return (
    <section
      id="client-portal"
      dir="rtl"
      className="relative py-14 sm:py-20 bg-gradient-to-b from-background via-[#F8F5EE] to-card overflow-hidden"
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-[#E5C667]/15 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -left-24 w-72 h-72 bg-[#1B4332]/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header / Intro */}
        <motion.div
          className="text-center mb-10 sm:mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E7ECE5] border border-[#1B4332]/15 text-[#1B4332] text-xs sm:text-sm font-medium mb-5 shadow-sm">
            <Sparkles className="w-4 h-4 text-[#B8893D]" />
            <span>ערוץ תקשורת אישי • וולנס, איזון ואריכות ימים</span>
          </div>

          <h2 className="font-heebo text-3xl sm:text-4xl md:text-5xl font-bold text-primary leading-tight mb-3">
            מרחב תקשורת אישי ואינטגרטיבי
            <span className="block font-frank text-[#B8893D] text-2xl sm:text-3xl md:text-4xl font-semibold mt-2">
              חוויית וולנס שמחברת בין גוף לנשמה
            </span>
          </h2>

          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            כדי שנוכל להתאים עבורך את מעטפת הטיפולים המדויקת ביותר, לשמור על קשר אישי ורציף ולפנק אותך בהטבות בלעדיות ומתנת יום הולדת — הצטרפי למועדון הלקוחות של BLOSSOM.
          </p>
        </motion.div>

        {/* Value / Benefit Cards */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto text-right mb-10 sm:mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`p-6 rounded-3xl border shadow-sm hover:shadow-md transition-all ${item.cardClass}`}
              >
                <div className="w-10 h-10 rounded-full bg-white/85 flex items-center justify-center mb-4 shadow-sm">
                  <Icon className={`w-5 h-5 ${item.iconClass}`} />
                </div>
                <h3 className="text-[#122E22] font-bold text-lg mb-1">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </motion.div>

        {/* Native Firebase VIP Registration Form Card */}
        <motion.div
          id="form-section"
          className="max-w-4xl mx-auto rounded-3xl bg-white shadow-xl shadow-[#122E22]/5 border border-[#1B4332]/15 overflow-hidden"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          {/* Card Header */}
          <div className="px-6 py-7 sm:px-10 sm:py-8 bg-gradient-to-l from-[#1B4332] via-[#275943] to-[#8F6824] text-[#FCFBF8]">
            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2E09E] text-[#122E22] text-xs font-bold mb-2 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>פורטל לקוחות רשמי</span>
              </div>
              <h3 className="font-heebo text-2xl sm:text-3xl font-bold text-white">
                הצטרפות למועדון VIP
              </h3>
              <p className="text-[#F0EAE0] text-sm mt-1">
                להטבות, עדכון מבצעים, תכני קהילה ומתנת יום הולדת
              </p>
            </div>
          </div>

          {/* Form Body */}
          <div className="p-6 sm:p-10 bg-[#FCFBF8]">
            {hasSubmitted ? (
              <div className="rounded-2xl bg-[#E7ECE5]/70 border border-[#1B4332]/20 p-6 sm:p-8 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#1B4332] text-[#F2E09E] mx-auto flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-heebo text-2xl font-bold text-[#1B4332]">
                  ברוכה הבאה למועדון BLOSSOM VIP!
                </h4>
                <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                  הפרטים שלך נשמרו בהצלחה במאגר הקליניקה. עכשיו תוכלי להצטרף גם לקבוצת הוואטסאפ של הקהילה ממש כאן למטה.
                </p>
                <button
                  type="button"
                  onClick={() => setHasSubmitted(false)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B4332] underline underline-offset-4 hover:text-[#8F6824]"
                >
                  רישום חברה נוספת
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-4 h-4 text-[#1B4332]" />
                      שם מלא <span className="text-rose-600">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="השם המלא שלך"
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-[#B8893D]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22]">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-[#1B4332]" />
                      טלפון (וואטסאפ) <span className="text-rose-600">*</span>
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="050-1234567"
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-[#B8893D]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22]">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-[#1B4332]" />
                      אימייל (אופציונלי)
                    </span>
                    <input
                      type="email"
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      dir="ltr"
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground text-right focus:outline-none focus:ring-2 focus:ring-[#B8893D]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22]">
                    <span className="inline-flex items-center gap-1.5">
                      <Cake className="w-4 h-4 text-[#8F6824]" />
                      תאריך לידה (למתנת יום הולדת 🎁)
                    </span>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-[#B8893D]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22] sm:col-span-2">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#1B4332]" />
                      יישוב / עיר מגורים (אופציונלי)
                    </span>
                    <input
                      type="text"
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="למשל: כפר יונה, נתניה, לב השרון..."
                      className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-[#B8893D]"
                    />
                  </label>
                </div>

                {/* Interests Chips */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#122E22]">
                    אילו תכנים וטיפולים הכי מעניינים אותך? (אפשר לבחור כמה)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {VIP_INTEREST_OPTIONS.map((item) => {
                      const active = interests.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleInterest(item)}
                          className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all ${
                            active
                              ? "bg-[#1B4332] text-[#FCFBF8] border-[#1B4332] shadow-sm"
                              : "bg-white text-[#122E22] border-[#1B4332]/20 hover:border-[#B8893D]"
                          }`}
                        >
                          {active ? "✓ " : ""}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#122E22]">
                  <span>משהו שחשוב שנדע או מטרה אישית לטיפול? (אופציונלי)</span>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="למשל: שחרור מתחים, שיפור שינה, טיפול זוגי ליום נישואין..."
                    className="w-full rounded-xl border border-[#1B4332]/20 bg-white px-4 py-3 text-sm font-normal text-foreground focus:outline-none focus:ring-2 focus:ring-[#B8893D] resize-y"
                  />
                </label>

                {/* Consent checkbox */}
                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#E7ECE5]/60 border border-[#1B4332]/15 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#1B4332] shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-[#122E22] leading-relaxed">
                    אני מאשרת להצטרף למאגר הלקוחות ולקבל עדכונים, הטבות חודשיות, הזמנות לסדנאות ומתנת יום הולדת מקליניקת BLOSSOM (ניתן להסיר את עצמך בכל עת).
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#1B4332] to-[#275943] hover:opacity-95 text-[#FCFBF8] border border-[#E5C667]/60 px-7 py-4 text-base sm:text-lg font-bold shadow-lg transition-all disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>שומר את הפרטים...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 text-[#F2E09E]" />
                      <span>הצטרפות למועדון BLOSSOM VIP</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Security & Share Footer */}
          <div className="px-6 py-4 bg-[#F0EAE0]/60 border-t border-[#1B4332]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#1B4332]" />
              <span>הפרטים נשמרים במאגר מאובטח ופרטי של קליניקת BLOSSOM</span>
            </div>
            <button
              type="button"
              onClick={handleCopySectionLink}
              className="text-[#1B4332] hover:text-[#8F6824] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>הקישור הועתק!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>העתקת קישור לטופס</span>
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Post-Submit VIP Confirmation & WhatsApp Community Card */}
        <motion.div
          ref={vipGroupRef}
          className={`max-w-4xl mx-auto mt-8 rounded-3xl border-2 p-6 sm:p-9 text-center shadow-lg transition-all ${
            hasSubmitted
              ? "bg-gradient-to-br from-[#E7ECE5] via-[#FCFBF8] to-[#F2E7D5] border-[#B8893D] ring-4 ring-[#E5C667]/30"
              : "bg-gradient-to-br from-[#E7ECE5]/80 via-[#FCFBF8] to-[#F2E7D5]/80 border-[#1B4332]/15"
          }`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B4332] text-[#F2E09E] text-xs sm:text-sm font-bold mb-4 shadow-sm">
            {hasSubmitted ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>הפרטים נשלחו! ברוכה הבאה למועדון הלקוחות של BLOSSOM</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>שלב אחרון לאחר שליחת הטופס</span>
              </>
            )}
          </div>

          <h3 className="font-heebo text-2xl sm:text-3xl font-bold text-[#1B4332] mb-2">
            הצטרפי לקבוצת הוואטסאפ של מועדון BLOSSOM VIP
          </h3>
          <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-6">
            קבלי אישור הצטרפות ישירות מאביבית והצטרפי לקהילת הוואטסאפ שלנו לעדכונים, הטבות בלעדיות, תכני וולנס ולונג׳ביטי, מבצעים ומתנת יום הולדת.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#1B4332] hover:bg-[#275943] text-[#FCFBF8] border-2 border-[#E5C667]/70 px-7 py-3.5 rounded-full text-base font-bold shadow-lg transition-all hover:scale-[1.03]"
            >
              <Users className="w-5 h-5 text-[#F2E09E] shrink-0" />
              <span>להצטרפות לקבוצת הוואטסאפ שלנו</span>
            </a>

            <a
              href={WHATSAPP_CONFIRM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#F2E09E] hover:bg-[#E5C667] text-[#122E22] border border-[#8F6824]/25 px-7 py-3.5 rounded-full text-base font-semibold shadow-md transition-all hover:scale-[1.03]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>אישור הצטרפות בוואטסאפ מול אביבית</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ClientPortalSection;
