import logoAsset from "@/assets/blossom-logo.png.asset.json";

const logo = logoAsset.url;

const Footer = () => {
  return (
    <footer className="py-10 bg-sage-light/60 text-muted-foreground" dir="rtl">
      <div className="max-w-6xl mx-auto px-6 flex flex-col items-center gap-4">
        <img src={logo} alt="אביבית פדלון" className="w-16 h-16 rounded-lg object-contain bg-background/70" />
        <p className="text-sm text-center">
          © {new Date().getFullYear()} אביבית פדלון — רפואה אינטגרטיבית. כל הזכויות שמורות.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
