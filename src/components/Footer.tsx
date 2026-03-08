import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="py-10 bg-foreground text-primary-foreground/70" dir="rtl">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center gap-4">
        <img src={logo} alt="" className="w-10 h-10 opacity-60" />
        <p className="text-sm">
          © {new Date().getFullYear()} אביבית פדלון — רפואה אינטגרטיבית. כל הזכויות שמורות.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
