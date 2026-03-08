import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin } from "lucide-react";

const ContactSection = () => {
  return (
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
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <a
            href="https://wa.me/972501234567"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-secondary text-secondary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-secondary/90 transition-colors shadow-md"
          >
            <MessageCircle className="w-5 h-5" />
            שלחו הודעה בוואטסאפ
          </a>
          <a
            href="tel:+972501234567"
            className="inline-flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-medium hover:bg-primary/90 transition-colors shadow-md"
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
  );
};

export default ContactSection;
