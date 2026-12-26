import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calculator, ClipboardCheck, Lock, CalendarCheck } from "lucide-react";

interface HealthDeclarationGateProps {
  formTitle?: string;
}

const HealthDeclarationGate = ({ formTitle }: HealthDeclarationGateProps) => {
  return (
    <div dir="rtl" className="min-h-screen bg-[#fbf5ef] text-[#2b2b2b] font-heebo">
      <div className="sticky top-0 z-30 bg-[#fbf5ef]/95 backdrop-blur border-b border-[#e6dccb]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1f3d2b] hover:text-[#a8875a] transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>חזרה לאתר BLOSSOM</span>
          </Link>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border-2 border-[#e6dccb] rounded-3xl p-6 sm:p-10 shadow-md text-center">
          <div className="w-16 h-16 rounded-full bg-[#f8ebe6] text-[#1f3d2b] mx-auto mb-4 flex items-center justify-center border border-[#e6dccb]">
            <Lock className="w-7 h-7" />
          </div>

          <h1 className="font-frank font-bold text-2xl sm:text-3xl text-[#1f3d2b] mb-2">
            {formTitle ? `${formTitle} — שלב 2 בתהליך` : "הצהרת בריאות — שלב 2 בתהליך"}
          </h1>
          <p className="text-[#6b6258] text-base leading-relaxed max-w-lg mx-auto mb-6">
            כדי שנוכל להתאים עבורך את הטיפול בצורה המדויקת ביותר, מילוי הצהרת הבריאות נפתח{" "}
            <strong className="text-[#1f3d2b]">מיד לאחר מילוי ושליחת מחשבון הצעת המחיר לאביבית</strong>.
          </p>

          <div className="bg-[#fbf5ef] border border-[#e6dccb] rounded-2xl p-4 sm:p-5 text-right space-y-3 mb-7">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#1f3d2b] text-white text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                1
              </div>
              <div>
                <p className="font-bold text-[#1f3d2b] text-sm sm:text-base flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-[#a8875a]" />
                  <span>מילוי ושליחת מחשבון הצעת מחיר לאביבית</span>
                </p>
                <p className="text-xs sm:text-sm text-[#6b6258]">
                  בוחרים את הטיפולים הרצויים, רואים את המחיר המדויק ושולחים לאביבית.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#e6dccb] text-[#1f3d2b] text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                2
              </div>
              <div>
                <p className="font-bold text-[#1f3d2b] text-sm sm:text-base flex items-center gap-1.5">
                  <ClipboardCheck className="w-4 h-4 text-[#a8875a]" />
                  <span>פתיחת הצהרת הבריאות (כללית / לנשים אחרי לידה)</span>
                </p>
                <p className="text-xs sm:text-sm text-[#6b6258]">
                  מיד לאחר שליחת הצעת המחיר ייפתחו שתי אפשרויות הצהרת הבריאות למילוי וחתימה.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-[#e6dccb] text-[#1f3d2b] text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                3
              </div>
              <div>
                <p className="font-bold text-[#1f3d2b] text-sm sm:text-base flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-[#a8875a]" />
                  <span>קבלת אישור תור מאביבית</span>
                </p>
                <p className="text-xs sm:text-sm text-[#6b6258]">
                  לאחר קבלת ובדיקת הצהרת הבריאות, אביבית תשלח אליך אישור תור סופי בוואטסאפ.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/quote"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1f3d2b] text-white font-bold text-base sm:text-lg px-7 py-3.5 hover:opacity-95 transition-opacity shadow-md"
            >
              <Calculator className="w-5 h-5" />
              <span>מעבר למחשבון הצעת מחיר (שלב 1)</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HealthDeclarationGate;
