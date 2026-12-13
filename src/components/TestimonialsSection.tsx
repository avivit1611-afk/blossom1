import {
  Quote,
  FileText,
  ChevronDown,
  Star,
  ExternalLink,
  MessageSquarePlus,
  CheckCircle2,
  Lock,
  Send,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, type FormEvent } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { toast } from "sonner";
import testimonialLetter from "@/assets/testimonial-letter.jpeg";
import FloatingDragonfly from "@/components/FloatingDragonfly";
import {
  db,
  TESTIMONIALS_COLLECTION,
  formatHebrewDate,
  type Testimonial,
} from "@/lib/firebase";

// Paste your Google Business Profile review link here (e.g. https://g.page/r/.../review)
const GOOGLE_REVIEWS_URL = "";

const RATING_LABELS: Record<number, string> = {
  1: "טעון שיפור",
  2: "בסדר",
  3: "טוב",
  4: "טוב מאוד",
  5: "חוויה מעולה!",
};

const staticTestimonials = [
  {
    text: `הגעתי לאביבית עם נפיחות וכבדות ברגליים שהקשו עליי בתפקוד היום-יומי. הטיפול התחיל באמבטיה פושרת לכפות הרגלים, בחרתי בטקס ארומתרפי ריח שליווה אותי לאורך הטיפול. העיסוי הלימפטי שלה היה פשוט הצלה.\n\nמעבר לידע הרפואי המרגיע שלה כקלינאית, הטיפול עצמו היה עדין אך עוצמתי בצורה בלתי רגילה.\n\nיצאתי מהקליניקה עם תחושת קלילות שלא הרגשתי שנים.\n\nאביבית יודעת בדיוק מה הגוף צריך.`,
    title: "הנפיחות ברגליים פשוט נעלמה",
    author: "מרים ל.",
  },
  {
    text: `הטיפול בקערות הטיבטיות קולנים ותדרי האור אצל אביבית הוא חוויה שקשה להסביר במילים. הצלילים והתנודות שהקערות מפיקות פשוט 'מסדרים' את הגוף מחדש. הרגשתי איך כל המתח שנאגר בתוכי פשוט נמס לתוך התדרים. השילוב עם עבודה של תדרי אור הוסיף בהירות ושקט שנשאר איתי ימים ארוכים.`,
    title: "איזון ושקט פנימי עמוק",
    author: "רונית א.",
  },
  {
    text: `סאונד הילינג עם אביבית זה הרבה מעבר להאזנה לצלילים. כמי שמגיעה מרקע קליני עשיר, אביבית משתמשת בסאונד בצורה מדויקת כדי להרגיע את מערכת העצבים. הרגשתי איך דפיקות הלב מאטות והשרירים משתחררים. זו מתנה מדהימה לכל מי שחווה סטרס וזקוק להטענה מחדש.`,
    title: "ריפוי אמיתי לגוף ולנפש",
    author: "אילנה ש.",
  },
  {
    text: `הסאונד הילינג אצל אביבית לקח אותי למסע פנימי עמוק מלווה בדמיון מודרך והקשבה עמוקה לגוף. הכלים המיוחדים שהיא משתמשת בהם יוצרים מעטפת של צלילים שחודרת ישר ללב. הרגשתי מוגנת, עטופה ומחוברת לעצמי בצורה שלא חוויתי קודם. השילוב של ארומתרפיה יחד עם הריפוי בצליל הופך את הטיפול למשהו שלם וייחודי.`,
    title: "מסע מרגש של חיבור לעצמי",
    author: "דנה כ.",
  },
  {
    text: `הגעתי לאביבית לספא ראש ולא ידעתי למה לצפות. זו הייתה אחת החוויות הכי מרגיעות שעברתי. העיסוי המדויק בקרקפת ועיסוי קצוות, השילוב של השמנים האתריים וריח המדויק לי עם הידיים המיומנות של אביבית פשוט שחררו ממני מתח של שבועות. הרגשתי שכל זרימת הדם לראש משתפרת והמחשבות פשוט נרגעו.\n\nזה הרבה מעבר לטיפול — עברתי מסע מדהים שמעניק שקט נפשי אמיתי.`,
    title: "ספא ראש — חוויה מרגיעה מעבר לדמיון",
    author: "סיגל ו.",
  },
  {
    text: `ספא הראש אצל אביבית הוא חוויה רב-חושית מדהימה. השילוב של המגע המדויק בקרקפת יחד עם ריחות הארומתרפיה והצלילים המרפאים ברקע יצרו אצלי תחושת ניתוק מוחלט מהרעש שבחוץ. כאחת שמגיעה עם רקע רפואי, אביבית משרה ביטחון ורוגע שאין לאף אחת אחרת. יצאתי מהטיפול עם תחושת קלילות ורעננות מופלאה. מומלץ בחום!`,
    title: "חוויה רב-חושית מדהימה",
    author: "מיכל ר.",
  },
];

const LetterImage = () => {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className={`cursor-pointer transition-all duration-300 ${expanded ? "" : "max-h-80 overflow-hidden rounded-xl relative"}`}
      onClick={() => setExpanded(!expanded)}
    >
      <img
        src={testimonialLetter}
        alt="מכתב תודה והערכה מסימה שרויטמן ושרית פיינשטיין"
        className="w-full rounded-xl"
      />
      {!expanded && (
        <div className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-card to-transparent flex items-end justify-center pb-3">
          <span className="text-xs text-primary font-semibold">לחצי להרחבה</span>
        </div>
      )}
    </div>
  );
};

const StarsRow = ({ rating }: { rating: number }) => {
  const safe = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`דירוג ${safe} מתוך 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`w-4 h-4 ${
            value <= safe
              ? "fill-secondary text-secondary"
              : "fill-transparent text-border"
          }`}
        />
      ))}
    </div>
  );
};

const TestimonialsSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [approvedReviews, setApprovedReviews] = useState<Testimonial[]>([]);

  // Form state
  const [rating, setRating] = useState<number>(5);
  const [name, setName] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [text, setText] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  useEffect(() => {
    const openFromNavigation = () => setIsOpen(true);
    const checkHash = () => {
      if (window.location.hash === "#testimonials") {
        setIsOpen(true);
      }
    };

    checkHash();
    window.addEventListener("hashchange", checkHash);
    window.addEventListener("open-testimonials", openFromNavigation);
    return () => {
      window.removeEventListener("hashchange", checkHash);
      window.removeEventListener("open-testimonials", openFromNavigation);
    };
  }, []);

  // Subscribe to APPROVED testimonials from Firebase Firestore
  useEffect(() => {
    const approvedQuery = query(
      collection(db, TESTIMONIALS_COLLECTION),
      where("status", "==", "approved"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      approvedQuery,
      (snapshot) => {
        const items: Testimonial[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Testimonial, "id">),
        }));
        setApprovedReviews(items);
      },
      (err) => {
        console.error("Failed to load approved testimonials:", err);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittedSuccess(false);

    const finalName = isAnonymous ? "אנונימי/ת" : name.trim();
    const finalText = text.trim();

    if (!finalName || finalName.length > 80) {
      toast.error("נא להזין שם (עד 80 תווים) או לסמן פרסום אנונימי.");
      return;
    }

    if (finalText.length < 5 || finalText.length > 2000) {
      toast.error("נא לכתוב לפחות 5 תווים (ועד 2000 תווים) על החוויה מהטיפול.");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, TESTIMONIALS_COLLECTION), {
        name: finalName,
        isAnonymous,
        rating,
        text: finalText,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      setName("");
      setIsAnonymous(false);
      setRating(5);
      setText("");
      setSubmittedSuccess(true);
      toast.success("תודה רבה! הרשמים נשלחו לאישור של אביבית ויופיעו באתר לאחר אישור.");
    } catch (err) {
      console.error("Failed to submit testimonial:", err);
      toast.error("אירעה שגיאה בשליחת הרשמים. נסי שוב בעוד רגע.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="relative pt-14 pb-8 bg-accent/30" dir="rtl">
      <FloatingDragonfly
        className="bottom-10 left-1/2 -translate-x-1/2"
        size="md"
        opacity={0.15}
        delay={1}
        rotate={15}
        floatDuration={11}
      />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground font-heebo mb-3">
            מה אומרות המטופלות
          </h2>
          <div className="w-20 h-1 bg-secondary mx-auto rounded-full" />
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 bg-card border border-border/50 rounded-full px-6 py-3 shadow-sm hover:shadow-md transition-all duration-300 text-primary font-semibold font-heebo"
          >
            <span>{isOpen ? "סגירת ההמלצות" : "לחצי לקריאת ההמלצות"}</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsFormOpen((prev) => !prev);
              setSubmittedSuccess(false);
            }}
            className="inline-flex items-center gap-2 bg-gold-light text-primary border border-secondary/30 rounded-full px-6 py-3 shadow-sm hover:shadow-md transition-all duration-300 font-semibold font-heebo"
          >
            <MessageSquarePlus className="w-4 h-4 text-secondary" />
            <span>{isFormOpen ? "סגירת טופס השיתוף" : "שתפי רשמים מהטיפול"}</span>
          </button>

          {GOOGLE_REVIEWS_URL && (
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-card text-primary border border-secondary/30 rounded-full px-6 py-3 shadow-sm hover:shadow-md transition-all duration-300 font-semibold font-heebo"
            >
              <Star className="w-4 h-4 fill-secondary text-secondary" />
              <span>השאירו המלצה בגוגל</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Patient Testimonial Submission Form */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="overflow-hidden mb-8"
            >
              <div className="max-w-2xl mx-auto bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border/60">
                <h3 className="text-xl font-bold text-primary font-heebo mb-1">
                  שיתוף חוויה לאחר טיפול
                </h3>
                <p className="text-sm text-muted-foreground mb-5">
                  נשמח לקרוא איך הרגשת לאחר הטיפול בקליניקה.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Star Rating Picker */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2 font-heebo">
                      איך היית מדרגת את החוויה?
                    </label>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="דירוג בכוכבים">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setRating(value)}
                            aria-label={`${value} כוכבים`}
                            aria-checked={rating === value}
                            className="p-1 transition-transform hover:scale-110 focus:outline-none"
                          >
                            <Star
                              className={`w-7 h-7 transition-colors ${
                                value <= rating
                                  ? "fill-secondary text-secondary"
                                  : "fill-transparent text-muted-foreground/40"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-sm font-semibold text-primary">
                        {RATING_LABELS[rating]}
                      </span>
                    </div>
                  </div>

                  {/* Name + Anonymous Checkbox */}
                  <div>
                    <label htmlFor="review-name" className="block text-sm font-semibold text-foreground mb-2 font-heebo">
                      השם שלך
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      maxLength={80}
                      disabled={isAnonymous}
                      value={isAnonymous ? "אנונימי/ת" : name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="לדוגמה: דנה כ."
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
                    />
                    <label className="inline-flex items-center gap-2 mt-2.5 text-sm text-muted-foreground cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="w-4 h-4 rounded accent-primary"
                      />
                      <span>פרסום באופן אנונימי ("אנונימי/ת")</span>
                    </label>
                  </div>

                  {/* Review Text */}
                  <div>
                    <label htmlFor="review-text" className="block text-sm font-semibold text-foreground mb-2 font-heebo">
                      הרשמים שלך מהטיפול
                    </label>
                    <textarea
                      id="review-text"
                      rows={4}
                      minLength={5}
                      maxLength={2000}
                      required
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="ספרי בכמה מילים על התחושה, האווירה והטיפול..."
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
                    />
                    <div className="text-left text-xs text-muted-foreground mt-1">
                      {text.length} / 2000
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-xl bg-accent/50 px-4 py-3 text-xs text-muted-foreground">
                    <Lock className="w-4 h-4 shrink-0 text-primary mt-0.5" />
                    <span>הרשמים נשלחים תחילה לאישור של אביבית, ויופיעו באתר רק לאחר אישורה.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-3 px-6 font-semibold font-heebo shadow-sm hover:opacity-95 transition-opacity disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? "שולח..." : "שליחת רשמים לאישור"}</span>
                  </button>

                  {submittedSuccess && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                      <div>
                        <p className="font-semibold">תודה רבה על השיתוף!</p>
                        <p className="text-emerald-800/90 text-xs mt-0.5">
                          הרשמים שלך התקבלו בהצלחה ויופיעו באתר מיד לאחר האישור של אביבית.
                        </p>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="grid md:grid-cols-2 gap-8 pt-4">
                {/* Approved testimonials from Firebase Firestore */}
                {approvedReviews.map((review, i) => {
                  const dateLabel = formatHebrewDate(review.createdAt);
                  return (
                    <motion.div
                      key={review.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: Math.min(i * 0.08, 0.4) }}
                      className="bg-card rounded-2xl p-7 shadow-sm border border-secondary/30 relative"
                    >
                      <Quote className="absolute top-5 left-5 w-8 h-8 text-secondary/30 rotate-180" />
                      <div className="mb-3">
                        <StarsRow rating={review.rating} />
                      </div>
                      <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-line mb-4">
                        {review.text}
                      </p>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <p className="text-secondary font-semibold">
                          — {review.name}
                        </p>
                        {dateLabel && (
                          <span className="text-xs text-muted-foreground">
                            {dateLabel}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}

                {/* Existing clinic testimonials */}
                {staticTestimonials.map((t, i) => (
                  <motion.div
                    key={`static-${i}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: Math.min((approvedReviews.length + i) * 0.08, 0.5) }}
                    className="bg-card rounded-2xl p-7 shadow-sm border border-border/50 relative"
                  >
                    <Quote className="absolute top-5 left-5 w-8 h-8 text-secondary/30 rotate-180" />
                    <h3 className="text-lg font-bold text-primary mb-3 font-heebo">
                      "{t.title}"
                    </h3>
                    <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-line mb-4">
                      {t.text}
                    </p>
                    <p className="text-secondary font-semibold text-sm">
                      — {t.author}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Thank-you letter */}
              <div className="mt-12">
                <div className="bg-card rounded-2xl p-7 shadow-sm border border-border/50 max-w-2xl mx-auto text-center">
                  <FileText className="w-8 h-8 text-secondary/60 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-primary mb-2 font-heebo">
                    מכתב תודה והערכה מרגשת
                  </h3>
                  <p className="text-muted-foreground text-sm mb-5">
                    מכתב תודה שנשלח לקופת חולים כללית — סימה שרויטמן ושרית פיינשטיין (הבת)
                  </p>
                  <LetterImage />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 text-center">
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            בואו נלמד מהשפירית להשתנות באומץ ולשמור על החיוניות בכל גיל.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
