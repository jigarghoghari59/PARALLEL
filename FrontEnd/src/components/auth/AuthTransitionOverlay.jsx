// FrontEnd/src/components/auth/AuthTransitionOverlay.jsx
import React from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

/**
 * Full-screen transition overlay mounted ABOVE <Routes> so it persists while
 * React Router navigates from /login or /signup to /dashboard.
 * Always pointer-events-none so it can never block clicks.
 */
export function AuthTransitionOverlay() {
  const { authTransition } = useAuth();
  if (!authTransition) return null;

  const { phase, color } = authTransition;

  if (phase === "fade") {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.14 }}
        className="fixed inset-0 z-[9999] bg-paper pointer-events-none"
      />
    );
  }

  const isCovering = phase === "cover";
  const isOpening = phase === "open";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden"
    >
      {/* Top half curtain */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: isCovering ? 1 : 0 }}
        transition={{
          duration: isOpening ? 0.42 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformOrigin: isOpening ? "top center" : "bottom center" }}
        className="absolute top-0 left-0 right-0 h-1/2 bg-paper"
      />

      {/* Bottom half curtain */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: isCovering ? 1 : 0 }}
        transition={{
          duration: isOpening ? 0.42 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ transformOrigin: isOpening ? "bottom center" : "top center" }}
        className="absolute bottom-0 left-0 right-0 h-1/2 bg-paper"
      />

      {/* Center sweeping line (sage on Login, purple on Signup) */}
      <motion.div
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{
          scaleX: 1,
          opacity: isOpening ? 0 : 1,
        }}
        transition={{
          scaleX: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.24, delay: isOpening ? 0.05 : 0 },
        }}
        style={{
          backgroundColor: color,
          transformOrigin: "left center",
        }}
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px]"
      />
    </div>
  );
}
