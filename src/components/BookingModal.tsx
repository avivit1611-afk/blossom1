import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Calendar, User, Phone, Mail, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BookingModal = ({ isOpen, onClose }: BookingModalProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    treatment: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // For now, open mailto link - can be replaced with actual email sending
    const mailtoLink = `mailto:avivit1611@gmail.com?subject=בקשה לקביעת תור - ${formData.treatment || "טיפול"}&body=שם: ${formData.name}%0Aטלפון: ${formData.phone}%0Aמייל: ${formData.email}%0A%0Aהודעה:%0A${formData.message}`;
    
    window.open(mailtoLink, "_blank");

    toast({
      title: "הבקשה נשלחה!",
      description: "אחזור אליך בהקדם לתיאום התור",
    });

    setIsSubmitting(false);
    setFormData({ name: "", phone: "", email: "", treatment: "", message: "" });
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
              className="relative w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden"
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
                    <p className="text-sm text-muted-foreground">מלאו את הפרטים ואחזור אליכם בהקדם</p>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    שם מלא
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="הכניסו את שמכם"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    טלפון
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="050-1234567"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    אימייל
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
                    placeholder="למשל: עיסוי לימפטי, קערות טיבטיות..."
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

                <Button
                  type="submit"
                  className="w-full mt-6 bg-sage-light text-primary border border-primary/15 hover:bg-sage-light/70"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    "שולח..."
                  ) : (
                    <>
                      <Send className="w-4 h-4 ml-2" />
                      שלחו בקשה
                    </>
                  )}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
