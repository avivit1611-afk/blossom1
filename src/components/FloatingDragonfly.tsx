import { motion } from "framer-motion";
import dragonflyBg from "@/assets/dragonfly-bg.png";

interface FloatingDragonflyProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  opacity?: number;
  delay?: number;
  rotate?: number;
  floatDuration?: number;
}

const sizeMap = {
  sm: "w-32 h-32 md:w-48 md:h-48",
  md: "w-48 h-48 md:w-72 md:h-72",
  lg: "w-64 h-64 md:w-96 md:h-96",
};

const FloatingDragonfly = ({
  className = "",
  size = "md",
  opacity = 0.15,
  delay = 0,
  rotate = 0,
  floatDuration = 8,
}: FloatingDragonflyProps) => {
  return (
    <motion.img
      src={dragonflyBg}
      alt=""
      aria-hidden="true"
      className={`absolute pointer-events-none select-none ${sizeMap[size]} ${className}`}
      initial={{ opacity: 0 }}
      animate={{
        opacity,
        y: [0, -15, 5, -10, 0],
        x: [0, 8, -5, 10, 0],
        rotate: [rotate, rotate + 3, rotate - 2, rotate + 1, rotate],
      }}
      transition={{
        opacity: { duration: 2, delay },
        y: { repeat: Infinity, duration: floatDuration, ease: "easeInOut", delay },
        x: { repeat: Infinity, duration: floatDuration * 1.3, ease: "easeInOut", delay: delay + 0.5 },
        rotate: { repeat: Infinity, duration: floatDuration * 1.5, ease: "easeInOut", delay },
      }}
    />
  );
};

export default FloatingDragonfly;
