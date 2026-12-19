import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageCircle, Calendar, User, Phone, Mail, MessageSquare, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "972527295559";
const CONTACT_EMAIL = "avivit1611@gmail.com";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BookingModal = ({ isOpen, onClose }: BookingModalProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    treatment: "",
    message: "",
  });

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
    if (formData.message.trim()) {
      lines.push(`הודעה: ${formData.message.trim()}`);
    }
    return lines.join("\n");
  };

  const validateForm = () => {
    if (!formData.name.trim() || !formData.phone.trim()) {
      toast({
        title: "נא למלא שם מלא וטלפון",
        description: "כדי שאוכל לחזור אליכם בהקדם לתיאום התור",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const text = buildMessageLines();
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.href = whatsappUrl;
    }

    toast({
      title: "נפתח חלון וואטסאפ עם הפרטים שלך",
      description: "לחצו שליחה בוואטסאפ ואחזור אליכם בהקדם לתיאום התור",
    });

    setFormData({ name: "", phone: "", email: "", treatment: "", message: "" });
    onClose();
  };

  const handleEmailFallback = () => {
    if (!validateForm()) return;

    const subject = `בקשה לקביעת תור - ${formData.treatment.trim() || "טיפול"}`;
    const body = buildMessageLines();
    const mailtoLink = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoLink;
    toast({
      title: "נפתחה טיוטת מייל",
      description: "שלחו את המייל שנפתח ואחזור אליכם בהקדם",
    });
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
            onClick={onClose}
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
                  onClick={onClose}
                  className="absolute top-4 left-4 p-2 rounded-full hover:bg-background/50 transition-colors"
                  aria-label="סגירת חלון קביעת תור"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3">
                  <Calendar className="w-8 h-8" />
                  <div>
                    <h2 className="text-xl font-bold">קביעת תור</h2>
                    <p className="text-sm text-muted-foreground">מלאו את הפרטים ונעבור ישר לוואטסאפ לתיאום מהיר</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    שם מלא *
                  </Label>
                  <Input
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="הכניסו את שמכם"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    טלפון *
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="050-1234567"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    אימייל (אופציונלי)
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your@email.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="treatment" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    טיפול מבוקש (אופציונלי)
                  </Label>
                  <Input
                    id="treatment"
                    value={formData.treatment}
                    onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                    placeholder="למשל: ספא ראש יפני, עיסוי לימפתי, טיפול בחום אונטסו..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    הודעה נוספת (אופציונלי)
                  </Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="ספרו לי קצת על עצמכם או על מה שתרצו לטפל..."
                    rows={3}
                  />
                </div>

                <div className="pt-2 space-y-2.5">
                  <Button
                    type="submit"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    size="lg"
                  >
                    <MessageCircle className="w-4 h-4 ml-2" />
                    שליחת הבקשה בוואטסאפ
                  </Button>

                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground pt-1">
                    <button
                      type="button"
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
                    <Link
                      to="/health"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-4"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>לפני הטיפול הראשון: למילוי הצהרת בריאות</span>
                    </Link>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
