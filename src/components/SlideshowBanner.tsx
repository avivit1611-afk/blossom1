import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Pause, Play } from "lucide-react";

// ============================================================
// 📌 כאן מגדירים את התמונות למצגת - אפשר לשנות בקלות!
// פשוט להוסיף או להסיר נתיבי תמונות מהמערך
// ============================================================
import slide1 from "@/assets/extremities-massage-slide-1.jpg";
import slide2 from "@/assets/extremities-massage-slide-2.jpg";
import slide3 from "@/assets/extremities-massage-slide-3.jpg";
import slide4 from "@/assets/extremities-massage-slide-4.jpg";
import slide5 from "@/assets/extremities-massage-slide-5.jpg";
import slide6 from "@/assets/extremities-massage-slide-6.jpg";
import slide7 from "@/assets/extremities-massage-slide-7.jpg";
import slide8 from "@/assets/extremities-massage-slide-8.jpg";
import slide9 from "@/assets/extremities-massage-slide-9.jpg";

const SLIDESHOW_IMAGES: string[] = [
  slide1, slide2, slide3, slide4, slide5,
  slide6, slide7, slide8, slide9,
];

const SLIDE_INTERVAL = 7000; // 7 שניות

// שקפים שצריכים סיבוב 180 מעלות (אינדקסים מ-0)
const ROTATED_SLIDES = new Set([2, 4, 5, 6, 7, 8]); // slides 3,5,6,7,8,9

const SlideshowBanner = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const totalSlides = SLIDESHOW_IMAGES.length;

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const timer = setInterval(goNext, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [isPaused, goNext, totalSlides]);

  if (totalSlides === 0) return null;

  return (
    <section className="py-12 bg-card/50">
      <div className="max-w-4xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-8">
          גלריית טיפולים
        </h2>

        <div className="relative overflow-hidden rounded-2xl shadow-xl bg-background">
          {/* Slide */}
          <div className="relative w-full flex items-center justify-center min-h-[300px] md:min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                className="relative"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <img
                  src={SLIDESHOW_IMAGES[currentIndex]}
                  alt={`שקף ${currentIndex + 1} מתוך ${totalSlides}`}
                  className="w-full h-auto max-h-[70vh] object-contain"
                  style={ROTATED_SLIDES.has(currentIndex) ? { transform: 'rotate(180deg)' } : undefined}
                />
                {/* שכבת כיסוי לטלפון בשקף 9 */}
                {currentIndex === 8 && (
                  <div 
                    className="absolute flex items-center justify-center"
                    style={{ 
                      top: '53%', 
                      left: '50%', 
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: 'rgba(245, 242, 235, 1)',
                      padding: '16px 32px',
                      borderRadius: '4px',
                      width: '75%',
                      height: '15%',
                    }}
                  >
                    <span className="text-[#1a6b5a] font-bold text-lg md:text-2xl" dir="rtl">
                      לקביעת תור וייעוץ: 052-7295559
                    </span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation arrows */}
          <button
            onClick={goPrev}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-accent transition-colors"
            aria-label="שקף קודם"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
          <button
            onClick={goNext}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-accent transition-colors"
            aria-label="שקף הבא"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>

          {/* Bottom bar: dots + pause */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border border-border">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="text-foreground/70 hover:text-foreground transition-colors"
              aria-label={isPaused ? "המשך" : "עצור"}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <div className="flex gap-1.5">
              {SLIDESHOW_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i === currentIndex
                      ? "bg-primary w-5"
                      : "bg-foreground/30 hover:bg-foreground/50"
                  }`}
                  aria-label={`שקף ${i + 1}`}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {currentIndex + 1}/{totalSlides}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SlideshowBanner;
