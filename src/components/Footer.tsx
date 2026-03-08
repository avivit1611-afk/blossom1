import logo from "@/assets/logo.jpg";

const Footer = () => {
  return (
    <footer className="py-10 bg-navy text-primary-foreground/70" dir="rtl">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center gap-4">
        <img src={logo} alt="אביבית פדלון" className="w-16 h-16 rounded-lg opacity-80 object-contain bg-cream/10" />
        <p className="text-sm text-center">
          © {new Date().getFullYear()} אביבית פדלון — רפואה אינטגרטיבית. כל הזכויות שמורות.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
