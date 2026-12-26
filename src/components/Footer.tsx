import { Link } from "react-router-dom";
import { openHealthDeclarationChoiceModal } from "./HealthDeclarationChoiceModal";

const logo = "/favicon.png";

const Footer = () => {
  return (
    <footer className="py-10 pb-24 sm:pb-10 bg-sage-light/60 text-muted-foreground" dir="rtl">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center gap-4">
        <img src={logo} alt="אביבית פדלון" className="w-16 h-16 rounded-lg object-contain bg-background/70" />
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
          <a href="#monthly-offer" className="font-semibold text-primary hover:opacity-80 transition-opacity">
            מבצע החודש
          </a>
          <a
            href="#testimonials"
            onClick={() => window.dispatchEvent(new Event("open-testimonials"))}
            className="hover:text-primary transition-colors"
          >
            המלצות
          </a>
          <a href="#client-portal" className="hover:text-primary transition-colors">
            הצטרפות למועדון VIP
          </a>
          <Link to="/quote" className="font-semibold text-primary hover:opacity-80 transition-opacity">
            תיאום תור והצעת מחיר
          </Link>
          <button
            type="button"
            onClick={openHealthDeclarationChoiceModal}
            className="font-semibold text-primary hover:opacity-80 transition-opacity cursor-pointer"
          >
            הצהרת בריאות
          </button>
          <a href="tel:+972527295559" className="hover:text-primary transition-colors">
            052-729-5559
          </a>
          <a
            href={`https://wa.me/972527295559?text=${encodeURIComponent("שלום אביבית, הגעתי דרך האתר שלך ואשמח לפרטים נוספים")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            וואטסאפ
          </a>
          <a href="mailto:avivit1611@gmail.com" className="hover:text-primary transition-colors" dir="ltr">
            avivit1611@gmail.com
          </a>
          <span>אשוח 30, כפר יונה</span>
          <Link to="/admin" className="hover:text-primary transition-colors">
            ניהול קליניקה
          </Link>
        </div>
        <p className="text-sm text-center leading-relaxed">
          <strong>© {new Date().getFullYear()} אביבית פדלון | BLOSSOM — רפואה אינטגרטיבית. כל הזכויות שמורות.</strong>
          <br />
          אין להעתיק, לשכפל או להפיץ את תכני האתר, הטפסים, המחשבון והעיצוב ללא אישור בכתב.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
