import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Baby,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import { useHealthAccess } from "@/hooks/useHealthAccess";

export const OPEN_HEALTH_MODAL_EVENT = "open-health-declaration-choice";

export function openHealthDeclarationChoiceModal() {
  window.dispatchEvent(new Event(OPEN_HEALTH_MODAL_EVENT));
}

const HealthDeclarationChoiceModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const unlocked = useHealthAccess("");
  const navigate = useNavigate();

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(OPEN_HEALTH_MODAL_EVENT, handleOpen);
    return () => {
      window.removeEventListener(OPEN_HEALTH_MODAL_EVENT, handleOpen);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleChoose = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="health-choice-title"
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#fbf5ef] border border-[#e6dccb] rounded-3xl shadow-2xl p-6 sm:p-8"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="סגירת חלון בחירת הצהרת בריאות"
              className="absolute top-4 left-4 p-2 rounded-full text-[#1f3d2b] hover:bg-[#e6dccb]/50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div
                className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center ${
                  unlocked
                    ? "bg-[#1f3d2b]/10 text-[#1f3d2b]"
                    : "bg-[#f3d9d6] text-[#80602f]"
                }`}
              >
                {unlocked ? (
                  <ClipboardCheck className="w-6 h-6" />
                ) : (
                  <Lock className="w-6 h-6" />
                )}
              </div>
              <h2
                id="health-choice-title"
                className="font-frank font-bold text-2xl sm:text-3xl text-[#1f3d2b]"
              >
                הצהרת בריאות
              </h2>
              {unlocked ? (
                <div className="mt-2 space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    הצעת המחיר נשלחה · כעת ניתן למלא הצהרת בריאות
                  </span>
                  <p className="text-sm sm:text-base text-[#6b6258] pt-1">
                    אנא בחרו את ההצהרה המתאימה לטיפול שלכם. לאחר המילוי אביבית תשלח אישור תור.
                  </p>
                </div>
              ) : (
                <p className="text-sm sm:text-base text-[#6b6258] mt-1.5 max-w-lg mx-auto leading-relaxed">
                  מילוי הצהרת הבריאות נפתח{" "}
                  <strong className="text-[#1f3d2b]">
                    רק לאחר שממלאים ושולחים קודם את הצעת המחיר לאביבית
                  </strong>
                  . ורק לאחר מילוי הצהרת הבריאות אביבית שולחת אישור תור.
                </p>
              )}
            </div>

            {!unlocked && (
              <div className="mb-5 bg-white border-2 border-[#1f3d2b]/20 rounded-2xl p-4 sm:p-5 text-center space-y-3">
                <p className="text-sm font-semibold text-[#1f3d2b]">
                  שלב 1: בנו הצעת מחיר במחשבון ושלחו לאביבית ← שלב 2: 2 אפשרויות הצהרת הבריאות
                  ייפתחו כאן מיד ← שלב 3: קבלת אישור תור מאביבית
                </p>
                <button
                  type="button"
                  onClick={() => handleChoose("/quote")}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#1f3d2b] text-white font-bold text-base hover:opacity-95 transition-opacity shadow-md cursor-pointer"
                >
                  <Calculator className="w-5 h-5" />
                  <span>מעבר למחשבון הצעת מחיר (שלב 1)</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: General Health Declaration */}
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && handleChoose("/health/general")}
                className={`group text-right flex flex-col justify-between bg-white border-2 rounded-2xl p-5 shadow-sm transition-all ${
                  unlocked
                    ? "border-[#e6dccb] hover:border-[#1f3d2b] hover:shadow-lg cursor-pointer"
                    : "border-[#e6dccb]/70 opacity-60 cursor-not-allowed"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[#e7ece5] text-[#1f3d2b] flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    {!unlocked && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6b6258] bg-[#fbf5ef] border border-[#e6dccb] px-2.5 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" />
                        ייפתח אחרי הצעת מחיר
                      </span>
                    )}
                  </div>
                  <h3 className="font-frank font-bold text-xl text-[#1f3d2b] mb-2">
                    הצהרת בריאות כללית
                  </h3>
                  <p className="text-sm text-[#6b6258] leading-relaxed">
                    לכלל הטיפולים בקליניקת BLOSSOM: ספא ראש יפני, עיסויים, טיפולי חום (FIR /
                    אונטסו), סאונד הילינג ודיקור יבש.
                  </p>
                </div>
                <div
                  className={`mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full font-semibold text-sm transition-colors ${
                    unlocked
                      ? "bg-[#1f3d2b] text-white group-hover:bg-[#1f3d2b]/90"
                      : "bg-[#e6dccb] text-[#6b6258]"
                  }`}
                >
                  {unlocked ? (
                    <>
                      <span>פתיחת הצהרה כללית</span>
                      <ArrowLeft className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>נפתח לאחר שליחת הצעת מחיר</span>
                    </>
                  )}
                </div>
              </button>

              {/* Option 2: Postpartum Health Declaration */}
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && handleChoose("/health/postpartum")}
                className={`group text-right flex flex-col justify-between bg-[#fffdfb] border-2 rounded-2xl p-5 shadow-sm transition-all ${
                  unlocked
                    ? "border-[#e6d3c8] hover:border-[#b08a3e] hover:shadow-lg cursor-pointer"
                    : "border-[#e6d3c8]/70 opacity-60 cursor-not-allowed"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[#f4d6cf] text-[#2f4d3c] flex items-center justify-center">
                      <Baby className="w-6 h-6" />
                    </div>
                    {!unlocked && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#56645b] bg-[#fbeee9] border border-[#e6d3c8] px-2.5 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" />
                        ייפתח אחרי הצעת מחיר
                      </span>
                    )}
                  </div>
                  <h3 className="font-frank font-bold text-xl text-[#2f4d3c] mb-2">
                    הצהרת בריאות לנשים אחרי לידה
                  </h3>
                  <p className="text-sm text-[#56645b] leading-relaxed">
                    טופס ייעודי לעיסוי לימפתי ופרסוטרפיה אחרי לידה — כולל שאלון רפואי מותאם
                    ליולדות והפקת טופס חתום.
                  </p>
                </div>
                <div
                  className={`mt-5 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full font-semibold text-sm transition-colors ${
                    unlocked
                      ? "bg-[#b08a3e] text-white group-hover:bg-[#9c7832]"
                      : "bg-[#e6d3c8] text-[#56645b]"
                  }`}
                >
                  {unlocked ? (
                    <>
                      <span>פתיחת הצהרה אחרי לידה</span>
                      <ArrowLeft className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>נפתח לאחר שליחת הצעת מחיר</span>
                    </>
                  )}
                </div>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default HealthDeclarationChoiceModal;
