import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin, Calendar } from "lucide-react";
import BookingModal from "./BookingModal";

const ContactSection = () => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <>
      <section className="py-20 bg-card" dir="rtl" id="contact">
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
            <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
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
              className="inline-flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-primary/90 transition-colors shadow-lg hover:shadow-xl hover:scale-105 transform duration-200"
            >
              <Calendar className="w-5 h-5" />
              קבעו תור עכשיו
            </button>

            <a
              href="https://wa.me/972527295559"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-secondary text-secondary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-secondary/90 transition-colors shadow-md"
            >
              <MessageCircle className="w-5 h-5" />
              שלחו הודעה בוואטסאפ
            </a>
            <a
              href="tel:+972501234567"
              className="inline-flex items-center gap-3 border-2 border-primary text-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <Phone className="w-5 h-5" />
              התקשרו עכשיו
            </a>
          </motion.div>

          <motion.div
            className="mt-12 flex items-center justify-center gap-2 text-muted-foreground"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <MapPin className="w-4 h-4" />
            <span>גם טיפולים מרחוק זמינים</span>
          </motion.div>
        </div>
      </section>

      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </>
  );
};

export default ContactSection;
