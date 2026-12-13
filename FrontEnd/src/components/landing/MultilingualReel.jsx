// src/components/landing/MultilingualReel.jsx
import React, { useState, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useReducedMotion,
} from "framer-motion";

/**
 * ============================================================================
 * MULTILINGUAL REEL COMPONENT (HIGH PERFORMANCE & GUARANTEED ANIMATION)
 * ============================================================================
 * Reusable vertical slot-machine / ticker reel that scrolls vertically through
 * language translations with decelerating cubic-bezier easing, motion blur, and
 * a clean final lock on the target word (English).
 */

export const MultilingualReel = ({
  words = [],
  finalIndex,
  delay = 0,
  duration = 2.85,
  isAnimating = false,
  className = "",
  wordClassName = "",
  underlineColor = "#C8E9A9",
  glowColor = "rgba(200, 233, 169, 0.55)",
  showCompletionPulse = true,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isLocked, setIsLocked] = useState(false);

  // Safe fallback if words array is empty
  const wordList = words.length > 0 ? words : ["Life"];
  const targetIndex = finalIndex !== undefined ? finalIndex : wordList.length - 1;
  const totalWords = wordList.length;

  // Percentage translation target:
  // e.g., if totalWords is 11 and targetIndex is 10, targetY is -(10 / 11) * 100%
  const targetY = totalWords > 1 ? -((targetIndex / totalWords) * 100) : 0;

  // MotionValues for 100% deterministic, hardware-accelerated transforms
  const y = useMotionValue(prefersReducedMotion ? targetY : 0);
  const blurVal = useMotionValue(0);

  // Map numerical MotionValues to CSS transform & filter strings
  const transformY = useTransform(y, (v) => `translateY(${v}%)`);
  const filter = useTransform(blurVal, (b) =>
    b > 0.08 ? `blur(${b.toFixed(1)}px)` : "none"
  );

  // Trigger animation cleanly when `isAnimating` turns true
  useEffect(() => {
    if (prefersReducedMotion) {
      y.set(targetY);
      blurVal.set(0);
      setIsLocked(true);
      if (onComplete) onComplete();
      return undefined;
    }

    if (!isAnimating) {
      y.set(0);
      blurVal.set(0);
      setIsLocked(false);
      return undefined;
    }

    // 1. Animate vertical translation with slot-machine deceleration
    const controlsY = animate(y, targetY, {
      duration: duration,
      delay: delay,
      ease: [0.12, 0.8, 0.22, 1], // Rapid ticker start smoothly coasting into final rest
      onComplete: () => {
        setIsLocked(true);
        if (onComplete) onComplete();
      },
    });

    // 2. Animate vertical motion blur during high-speed phase
    const controlsBlur = animate(blurVal, [0, 3.4, 2.4, 0.6, 0], {
      duration: duration,
      delay: delay,
      times: [0, 0.14, 0.45, 0.82, 1],
      ease: "easeOut",
    });

    return () => {
      controlsY.stop();
      controlsBlur.stop();
    };
  }, [isAnimating, prefersReducedMotion, targetY, delay, duration, onComplete, y, blurVal]);

  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden select-none ${className}`}
      style={{
        height: "1.15em",
        verticalAlign: "middle",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 82%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 82%, transparent 100%)",
      }}
    >
      {/* 
        ------------------------------------------------------------------------
        1. INVISIBLE SIZER: Measures the widest word across translations.
        Locks the reel width so surrounding text never jumps while spinning.
        ------------------------------------------------------------------------
      */}
      <span
        aria-hidden="true"
        className="invisible pointer-events-none select-none h-0 overflow-hidden flex flex-col shrink-0"
      >
        {wordList.map((w, idx) => (
          <span key={idx} className={`whitespace-nowrap px-1 ${wordClassName}`}>
            {w}
          </span>
        ))}
      </span>

      {/* 
        ------------------------------------------------------------------------
        2. TICKER REEL (Hardware Accelerated Motion Drum)
        ------------------------------------------------------------------------
      */}
      <motion.div
        className="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform"
        style={{
          transform: transformY,
          filter: filter,
        }}
      >
        {wordList.map((word, idx) => (
          <div
            key={idx}
            className={`flex items-center justify-center shrink-0 w-full whitespace-nowrap px-1 ${wordClassName}`}
            style={{ height: "1.15em" }}
          >
            {word}
          </div>
        ))}
      </motion.div>

      {/* 
        ------------------------------------------------------------------------
        3. COMPLETION PULSE & UNDERLINE
        Presents an accent baseline underline & ambient glow pulse when locked.
        ------------------------------------------------------------------------
      */}
      {showCompletionPulse && (
        <>
          <motion.span
            initial={{ scaleX: 0, opacity: 0 }}
            animate={
              isLocked
                ? { scaleX: 1, opacity: [0, 0.95, 0.8] }
                : { scaleX: 0, opacity: 0 }
            }
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute bottom-1 inset-x-1 h-[2px] rounded-full pointer-events-none"
            style={{
              background: underlineColor,
              boxShadow: `0 0 10px ${glowColor}`,
              transformOrigin: "center",
            }}
          />

          <motion.span
            initial={{ opacity: 0 }}
            animate={
              isLocked
                ? { opacity: [0, 0.45, 0] }
                : { opacity: 0 }
            }
            transition={{
              duration: 0.85,
              ease: "easeOut",
            }}
            className="absolute inset-0 rounded-lg pointer-events-none"
            style={{
              background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 72%)`,
            }}
          />
        </>
      )}
    </span>
  );
};

export default MultilingualReel;
