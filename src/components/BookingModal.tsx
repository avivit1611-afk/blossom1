import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { openHealthDeclarationChoiceModal } from "./HealthDeclarationChoiceModal";
import {
  X,
  MessageCircle,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  MessageSquare,
  ClipboardCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { db, APPOINTMENTS_COLLECTION, type AppointmentSource } from "@/lib/firebase";
import { CLINIC_TREATMENT_OPTIONS, formatIsoDateIL } from "@/lib/clinicUtils";

const WHATSAPP_NUMBER = "972527295559";
const CONTACT_EMAIL = "avivit1611@gmail.com";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const initialFormState = {
  name: "",
  phone: "",
  email: "",
  treatment: "",
  preferredDate: "",
  preferredTime: "",
  message: "",
};

const BookingModal = ({ isOpen, onClose }: BookingModalProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const buildMessageLines = () => {
    const lines = [
      "שלום אביבית, אשמח לקבוע תור דרך האתר:",
      `שם מלא: ${formData.name.trim()}`,
      `טלפון: ${formData.phone.trim()}`,
    ];
    if (formData.email.trim()) {
      lines.push(`אימייל: ${formData.email.trim()}`);
    }
    if (formData.treatment.trim()) {
      lines.push(`טיפול מבוקש: ${formData.treatment.trim()}`);
    }
    if (formData.preferredDate.trim()) {
      lines.push(`תאריך מועדף: ${formatIsoDateIL(formData.preferredDate.trim())}`);
    }
    if (formData.preferredTime.trim()) {
      lines.push(`שעה מועדפת: ${formData.preferredTime.trim()}`);
    }
    if (formData.message.trim()) {
      lines.push(`הודעה: ${formData.message.trim()}`);
    }
    return lines.join("\n");
  };

  const validateForm = () => {
    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    if (!trimmedName || trimmedPhone.length < 7) {
      toast({
        title: "נא למלא שם מלא וטלפון תקין",
        description: "כדי שאוכל לחזור אליכם בהקדם לתיאום התור",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const saveAppointmentToFirebase = async (source: AppointmentSource) => {
    await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
      name: formData.name.trim().slice(0, 100),
      phone: formData.phone.trim().slice(0, 30),
      email: formData.email.trim().slice(0, 120),
      treatment: formData.treatment.trim().slice(0, 150),
      preferredDate: formData.preferredDate.trim().slice(0, 20),
      preferredTime: formData.preferredTime.trim().slice(0, 30),
      message: formData.message.trim().slice(0, 2000),
      source,
      status: "pending",
      createdAt: serverTimestamp(),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || submitting) return;

    setSubmitting(true);
    const text = buildMessageLines();
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    try {
      await saveAppointmentToFirebase("whatsapp");
    } catch (err) {
      console.error("Failed to save appointment to Firestore:", err);
    }

    const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = whatsappUrl;
    }

    toast({
      title: "הבקשה לתור נשמרה במערכת!",
      description: "נפתח חלון וואטסאפ להמשך תיאום מהיר מול אביבית.",
    });

    setSubmitting(false);
    setFormData(initialFormState);
    setSavedSuccess(false);
    onClose();
  };

  const handleSaveOnly = async () => {
    if (!validateForm() || submitting) return;
    setSubmitting(true);
    try {
      await saveAppointmentToFirebase("website");
      setSavedSuccess(true);
      toast({
        title: "הבקשה לתור נקלטה בהצלחה!",
        description: "אביבית תקבל את הפרטים ותחזור אליכם לאישור ושיבוץ ביומן.",
      });
      setFormData(initialFormState);
    } catch (err) {
      console.error("Failed to save appointment:", err);
      toast({
        title: "אירעה שגיאה בשמירת הבקשה",
        description: "ניתן לשלוח את הבקשה ישירות בוואטסאפ או לנסות שוב.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailFallback = async () => {
    if (!validateForm() || submitting) return;
    setSubmitting(true);
    try {
      await saveAppointmentToFirebase("email");
    } catch (err) {
      console.error("Failed to save email booking:", err);
    } finally {
      setSubmitting(false);
    }

    const subject = `בקשה לקביעת תור - ${formData.treatment.trim() || "טיפול"}`;
    const body = buildMessageLines();
    const mailtoLink = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoLink;
    toast({
      title: "הבקשה נשמרה ונפתחה טיוטת מייל",
      description: "שלחו את המייל שנפתח ואחזור אליכם בהקדם",
    });
  };

  const handleClose = () => {
    setSavedSuccess(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-background rounded-2xl shadow-2xl"
              dir="rtl"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-accent p-6 text-accent-foreground">
                <button
                  onClick={handleClose}
                  className="absolute top-4 left-4 p-2 rounded-full hover:bg-background/50 transition-colors"
                  aria-label="סגירת חלון קביעת תור"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold">קביעת תור</h2>
                    <p className="text-sm text-muted-foreground">
                      הבקשה נשמרת ישירות במערכת הקליניקה לתיאום ושיבוץ מהיר
                    </p>
                  </div>
                </div>
              </div>

              {savedSuccess ? (
                <div className="p-7 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-primary">הבקשה לתור התקבלה בהצלחה!</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    הפרטים נשמרו במערכת הקליניקה. אביבית תחזור אליכם בהקדם לאישור ושיבוץ התור ביומן.
                  </p>
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        openHealthDeclarationChoiceModal();
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-primary font-semibold py-2.5 px-4 hover:bg-accent/80 transition-colors cursor-pointer"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>לפני הטיפול הראשון: מילוי הצהרת בריאות</span>
                    </button>
                    <Button type="button" variant="outline" className="w-full" onClick={handleClose}>
                      סגירה
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      שם מלא *
                    </Label>
                    <Input
                      id="name"
                      required
                      maxLength={100}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="הכניסו את שמכם"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      טלפון *
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="050-1234567"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-primary" />
                      אימייל (אופציונלי — לשליחת זימון ביומן)
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      maxLength={120}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="treatment" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      טיפול מבוקש (אופציונלי)
                    </Label>
                    <Input
                      id="treatment"
                      list="blossom-treatment-options"
                      maxLength={150}
                      value={formData.treatment}
                      onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                      placeholder="בחרו או הקלידו טיפול (למשל: ספא ראש יפני)"
                    />
                    <datalist id="blossom-treatment-options">
                      {CLINIC_TREATMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} />
                      ))}
                    </datalist>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="preferredDate" className="flex items-center gap-1.5 text-xs sm:text-sm">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        תאריך מועדף
                      </Label>
                      <Input
                        id="preferredDate"
                        type="date"
                        value={formData.preferredDate}
                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="preferredTime" className="flex items-center gap-1.5 text-xs sm:text-sm">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        שעה מועדפת
                      </Label>
                      <Input
                        id="preferredTime"
                        type="time"
                        value={formData.preferredTime}
                        onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message" className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-primary" />
                      הודעה נוספת (אופציונלי)
                    </Label>
                    <Textarea
                      id="message"
                      maxLength={2000}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="ספרו לי קצת על עצמכם או על מה שתרצו לטפל..."
                      rows={2}
                    />
                  </div>

                  <div className="pt-2 space-y-2.5">
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      size="lg"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      ) : (
                        <MessageCircle className="w-4 h-4 ml-2" />
                      )}
                      שליחת הבקשה בוואטסאפ
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={submitting}
                      onClick={handleSaveOnly}
                      className="w-full"
                    >
                      שמירת בקשה באתר (ללא וואטסאפ)
                    </Button>

                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground pt-1">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleEmailFallback}
                        className="inline-flex items-center gap-1.5 hover:text-primary transition-colors underline-offset-4 hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        או שלחו במייל
                      </button>
                      <a
                        href="tel:+972527295559"
                        className="inline-flex items-center gap-1.5 hover:text-primary transition-colors underline-offset-4 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        חיוג ישיר: 052-729-5559
                      </a>
                    </div>

                    <div className="pt-2 border-t border-border text-center">
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          openHealthDeclarationChoiceModal();
                        }}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4 cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>לפני הטיפול הראשון: למילוי הצהרת בריאות</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
