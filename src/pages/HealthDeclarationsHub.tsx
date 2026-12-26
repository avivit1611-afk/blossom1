import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Check,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useHealthAccess } from "@/hooks/useHealthAccess";
import HealthDeclarationGate from "@/components/HealthDeclarationGate";

const HealthDeclarationsHub = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const location = useLocation();
  const allowed = useHealthAccess(location.search);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "הצהרות בריאות · BLOSSOM";
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleCopy = async (key: string, path: string, label: string) => {
    const url = `${window.location.origin}${path}?direct=1`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      toast.success(`הקישור הישיר ל${label} הועתק!`);
      window.setTimeout(() => setCopiedKey(null), 2800);
    } catch {
      toast.error("לא ניתן היה להעתיק את הקישור");
    }
  };

  if (!allowed) {
    return <HealthDeclarationGate />;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#fbf5ef] text-[#2b2b2b] font-heebo">
      {/* Top nav */}
      <div className="sticky top-0 z-30 bg-[#fbf5ef]/95 backdrop-blur border-b border-[#e6dccb]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f3d2b] hover:text-[#a8875a] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לאתר BLOSSOM</span>
          </Link>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
        <div className="text-center mb-10">
          <img
            src="/blossom-seal.webp"
            alt="BLOSSOM"
            className="w-24 h-24 rounded-full mx-auto mb-4 shadow-md border-2 border-[#e6dccb] object-cover"
          />
          <h1 className="font-frank font-bold text-3xl sm:text-4xl text-[#1f3d2b] mb-2">
            הצהרת בריאות והסכמה לטיפול
          </h1>
          <p className="text-[#6b6258] text-base sm:text-lg max-w-xl mx-auto">
            אנא בחרו את הטופס המתאים לטיפול שלכם. המידע נשמר בסודיות מלאה במאגר המאובטח של קליניקת BLOSSOM.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: General */}
          <div className="flex flex-col justify-between bg-white border-2 border-[#e6dccb] rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#e7ece5] text-[#1f3d2b] flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="font-frank font-bold text-2xl text-[#1f3d2b] mb-2">
                הצהרת בריאות כללית
              </h2>
              <p className="text-sm sm:text-base text-[#6b6258] leading-relaxed mb-6">
                מתאימה לכלל הטיפולים בקליניקה: ספא ראש יפני, עיסוי לימפתי, פרסותרפיה, מדרותרפיה, עיסויים, טיפולי חום (FIR / אונטסו), סאונד הילינג ודיקור יבש.
              </p>
            </div>
            <div className="space-y-2.5">
              <Link
                to="/health/general"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#1f3d2b] text-white font-bold text-base hover:opacity-95 transition-opacity"
              >
                <span>פתיחת הצהרת בריאות כללית</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => handleCopy("general", "/health/general", "הצהרת הבריאות הכללית")}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#e6dccb] bg-[#fbf5ef] text-sm font-medium text-[#1f3d2b] hover:border-[#a8875a] transition-colors"
              >
                {copiedKey === "general" ? (
                  <>
                    <Check className="w-4 h-4 text-[#1f3d2b]" />
                    <span>הקישור הועתק!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-[#a8875a]" />
                    <span>העתקת קישור ישיר לטופס הכללי</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card 2: Postpartum */}
          <div className="flex flex-col justify-between bg-[#fffdfb] border-2 border-[#e6d3c8] rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#f4d6cf] text-[#2f4d3c] flex items-center justify-center mb-4">
                <Baby className="w-6 h-6" />
              </div>
              <h2 className="font-frank font-bold text-2xl text-[#2f4d3c] mb-2">
                הצהרת בריאות לנשים אחרי לידה
              </h2>
              <p className="text-sm sm:text-base text-[#56645b] leading-relaxed mb-6">
                טופס ייעודי לעיסוי לימפתי ופרסוטרפיה אחרי לידה — כולל פרטי לידה והנקה, שאלון רפואי מותאם ליולדות, חתימה והפקת טופס חתום.
              </p>
            </div>
            <div className="space-y-2.5">
              <Link
                to="/health/postpartum"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full bg-[#b08a3e] text-white font-bold text-base hover:bg-[#9c7832] transition-colors"
              >
                <span>פתיחת הצהרה לנשים אחרי לידה</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  handleCopy("postpartum", "/health/postpartum", "הצהרת הבריאות אחרי לידה")
                }
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#e6d3c8] bg-[#fbeee9]/60 text-sm font-medium text-[#2f4d3c] hover:border-[#b08a3e] transition-colors"
              >
                {copiedKey === "postpartum" ? (
                  <>
                    <Check className="w-4 h-4 text-[#2f4d3c]" />
                    <span>הקישור הועתק!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 text-[#b08a3e]" />
                    <span>העתקת קישור ישיר לטופס אחרי לידה</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-[#a8875a] text-sm">
          Blossom · אביבית פדלון – רפואה אינטגרטיבית · אשוח 30, כפר יונה · 052-729-5559
        </footer>
      </main>
    </div>
  );
};

export default HealthDeclarationsHub;
