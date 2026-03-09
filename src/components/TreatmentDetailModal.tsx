import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export interface PresentationSlide {
  type: "image" | "text";
  src?: string;
  title?: string;
  content?: string;
}

export interface TreatmentPresentation {
  id: string;
  name: string;
  slides: PresentationSlide[];
}

interface TreatmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  presentation: TreatmentPresentation | null;
}

const TreatmentDetailModal = ({
  isOpen,
  onClose,
  presentation,
}: TreatmentDetailModalProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Reset state when presentation changes
  useEffect(() => {
    setFullscreenImage(null);
    setCurrentSlide(0);
    api?.scrollTo(0);
  }, [presentation?.id, api]);

  // Update current slide when carousel changes
  useEffect(() => {
    if (!api) return;
    
    api.on("select", () => {
      setCurrentSlide(api.selectedScrollSnap());
    });
  }, [api]);

  if (!presentation) return null;

  const totalSlides = presentation.slides.length;

  const goToSlide = (index: number) => {
    api?.scrollTo(index);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent 
          className={cn(
            "max-w-[90vw] md:max-w-[55vw] lg:max-w-[42vw] h-[85vh] p-0 gap-0 overflow-hidden",
            "bg-background border-none shadow-2xl"
          )}
          dir="rtl"
        >
          {/* Header */}
          <DialogHeader className="px-6 py-4 border-b border-border bg-card">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl md:text-2xl font-bold text-foreground">
                {presentation.name}
              </DialogTitle>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {currentSlide + 1} / {totalSlides}
                </span>
              </div>
            </div>
          </DialogHeader>

          {/* Carousel Content */}
          <div className="flex-1 overflow-hidden relative bg-muted/30" style={{ minHeight: 0 }}>
            <Carousel
              setApi={setApi}
              className="h-full"
              opts={{
                direction: "rtl",
                loop: true,
              }}
            >
              <CarouselContent className="h-full">
                {presentation.slides.map((slide, index) => (
                  <CarouselItem key={index} className="h-full">
                    {slide.type === "image" && slide.src ? (
                      <div className="h-full overflow-auto flex items-start justify-center p-2 md:p-4">
                        <motion.img
                          src={slide.src}
                          alt={`שקף ${index + 1}`}
                          className="w-full max-w-4xl object-contain rounded-lg shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => setFullscreenImage(slide.src!)}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    ) : (
                      <div className="h-full overflow-auto flex items-center justify-center p-4 md:p-8">
                        <motion.div
                          className="bg-card rounded-2xl p-8 md:p-12 max-w-3xl w-full shadow-lg"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          {slide.title && (
                            <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
                              {slide.title}
                            </h3>
                          )}
                          {slide.content && (
                            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                              {slide.content}
                            </p>
                          )}
                        </motion.div>
                      </div>
                    )}
                  </CarouselItem>
                ))}
              </CarouselContent>

              {/* Navigation buttons */}
              <CarouselPrevious 
                className="right-4 left-auto h-12 w-12 bg-background/90 backdrop-blur-sm border-border hover:bg-accent"
              />
              <CarouselNext 
                className="left-4 right-auto h-12 w-12 bg-background/90 backdrop-blur-sm border-border hover:bg-accent"
              />
            </Carousel>
          </div>

          {/* Thumbnail strip / Dots */}
          <div className="px-4 py-3 border-t border-border bg-card overflow-x-auto">
            <div className="flex items-center justify-center gap-2">
              {presentation.slides.map((slide, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={cn(
                    "transition-all duration-200 rounded-md overflow-hidden flex-shrink-0",
                    currentSlide === index
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "opacity-60 hover:opacity-100"
                  )}
                >
                  {slide.type === "image" && slide.src ? (
                    <img
                      src={slide.src}
                      alt={`תצוגה מקדימה ${index + 1}`}
                      className="w-12 h-9 md:w-16 md:h-12 object-cover"
                    />
                  ) : (
                    <div className={cn(
                      "w-12 h-9 md:w-16 md:h-12 flex items-center justify-center text-xs font-semibold",
                      currentSlide === index ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"
                    )}>
                      {index + 1}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {fullscreenImage && (
          <motion.div
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setFullscreenImage(null)}
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/20 z-10"
              onClick={(e) => {
                e.stopPropagation();
                setFullscreenImage(null);
              }}
            >
              <X className="w-6 h-6" />
            </Button>
            <motion.img
              src={fullscreenImage}
              alt="תצוגה מוגדלת"
              className="max-w-[95vw] max-h-[95vh] object-contain"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default TreatmentDetailModal;
