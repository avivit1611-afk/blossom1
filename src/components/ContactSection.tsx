import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin, Calendar, ClipboardCheck, Calculator } from "lucide-react";
import BookingModal from "./BookingModal";
import { openHealthDeclarationChoiceModal } from "./HealthDeclarationChoiceModal";

const ContactSection = () => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <>
      <section className="py-14 bg-card" dir="rtl" id="contact">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-heebo font-bold text-foreground mb-4">
              בואו נתחיל את המסע שלכם
            </h2>
            <p className="text-muted-foreground text-lg mb-6 max-w-xl mx-auto">
              אשמח לשמוע מכם ולהתאים את הטיפול המדויק עבורכם
            </p>
          </motion.div>

          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {/* Book Appointment Button */}
            <button
              onClick={() => setIsBookingOpen(true)}
              className="inline-flex items-center gap-3 bg-sage-light text-primary border border-primary/15 px-8 py-4 rounded-full text-lg font-medium hover:bg-sage-light/70 transition-colors shadow-lg hover:shadow-xl hover:scale-105 transform duration-200"
            >
              <Calendar className="w-5 h-5" />
              קבעו תור עכשיו
            </button>

            <a
              href={`https://wa.me/972527295559?text=${encodeURIComponent("שלום אביבית, הגעתי דרך האתר שלך ואשמח לקבוע תור")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-gold-light text-foreground border border-secondary/15 px-8 py-4 rounded-full text-lg font-medium hover:bg-gold-light/70 transition-colors shadow-md"
            >
              <MessageCircle className="w-5 h-5" />
              שלחו הודעה בוואטסאפ
            </a>
            <a
              href="tel:+972527295559"
              className="inline-flex items-center gap-3 border-2 border-primary/30 text-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-sage-light hover:text-primary transition-colors"
            >
              <Phone className="w-5 h-5" />
              התקשרו: 052-729-5559
            </a>
            <Link
              to="/quote"
              className="inline-flex items-center gap-3 bg-gold-light text-primary border border-secondary/30 px-8 py-4 rounded-full text-lg font-semibold hover:bg-gold-light/80 transition-colors shadow-md"
            >
              <Calculator className="w-5 h-5" />
              מחשבון הצעת מחיר
            </Link>
            <button
              type="button"
              onClick={openHealthDeclarationChoiceModal}
              className="inline-flex items-center gap-3 bg-accent text-primary border border-primary/20 px-8 py-4 rounded-full text-lg font-semibold hover:bg-accent/80 transition-colors shadow-md cursor-pointer"
            >
              <ClipboardCheck className="w-5 h-5" />
              מילוי הצהרת בריאות
            </button>
          </motion.div>

          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 text-muted-foreground text-sm md:text-base"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>אשוח 30, כפר יונה</span>
            </div>
            <a
              href="mailto:avivit1611@gmail.com"
              className="hover:text-primary transition-colors underline-offset-4 hover:underline"
              dir="ltr"
            >
              avivit1611@gmail.com
            </a>
          </motion.div>
        </div>
      </section>

      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </>
  );
};

export default ContactSection;
