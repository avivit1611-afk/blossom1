import { MessageCircle } from "lucide-react";

const WHATSAPP_URL = `https://wa.me/972527295559?text=${encodeURIComponent(
  "שלום אביבית, הגעתי דרך האתר שלך ואשמח לפרטים נוספים"
)}`;

const FloatingContactButton = () => {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="שליחת הודעה בוואטסאפ לאביבית"
      dir="rtl"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2.5 bg-primary text-primary-foreground border border-gold-light/60 px-4 py-3 sm:px-5 sm:py-3.5 rounded-full shadow-xl hover:bg-primary/90 hover:scale-105 transition-all duration-200"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-sm sm:text-base font-medium whitespace-nowrap">
        דברו איתי בוואטסאפ
      </span>
    </a>
  );
};

export default FloatingContactButton;
