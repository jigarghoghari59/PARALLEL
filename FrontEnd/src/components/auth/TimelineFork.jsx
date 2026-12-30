// FrontEnd/src/components/auth/TimelineFork.jsx
import React from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Single decorative element for Login/Signup:
 * One thin line enters from the left and forks into two paths echoing the two-ring logo.
 * Sage (#C8E9A9) = returning (Login), Purple (#9678C9) = new (Signup).
 */
export function TimelineFork({ active = "login" }) {
  const prefersReducedMotion = useReducedMotion();
  const isLogin = active === "login";

  const drawTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.4, ease: [0.22, 1, 0.36, 1] };

  const highlightTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] };

  return (
    <svg
      viewBox="0 0 560 220"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[520px] h-auto block"
    >
      {/* Incoming stem line */}
      <motion.path
        d="M 0 110 L 170 110"
        stroke="var(--color-rule)"
        strokeWidth="1.5"
        initial={prefersReducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={drawTransition}
      />

      {/* Origin split node */}
      <circle cx="170" cy="110" r="3" fill="var(--color-ink)" fillOpacity="0.8" />

      {/* Returning branch (upper, sage #C8E9A9) */}
      <motion.path
        d="M 170 110 C 260 110, 290 52, 405 52 L 520 52"
        stroke={isLogin ? "var(--color-accent)" : "var(--color-rule)"}
        strokeWidth={isLogin ? 2 : 1.25}
        initial={prefersReducedMotion ? false : { pathLength: 0 }}
        animate={{
          pathLength: 1,
          stroke: isLogin ? "#C8E9A9" : "#292C2C",
          strokeOpacity: isLogin ? 1 : 0.9,
        }}
        transition={{
          pathLength: drawTransition,
          stroke: highlightTransition,
          strokeOpacity: highlightTransition,
        }}
      />

      {/* New branch (lower, purple #9678C9) */}
      <motion.path
        d="M 170 110 C 260 110, 290 168, 405 168 L 520 168"
        stroke={!isLogin ? "var(--color-purple)" : "var(--color-rule)"}
        strokeWidth={!isLogin ? 2 : 1.25}
        initial={prefersReducedMotion ? false : { pathLength: 0 }}
        animate={{
          pathLength: 1,
          stroke: !isLogin ? "#9678C9" : "#292C2C",
          strokeOpacity: !isLogin ? 1 : 0.9,
        }}
        transition={{
          pathLength: drawTransition,
          stroke: highlightTransition,
          strokeOpacity: highlightTransition,
        }}
      />

      {/* Endpoint ring: Returning (matches left ring of logo) */}
      <motion.g
        animate={{ opacity: isLogin ? 1 : 0.35 }}
        transition={highlightTransition}
      >
        <circle
          cx="532"
          cy="52"
          r="10"
          stroke="var(--color-ink)"
          strokeWidth="1.75"
          strokeOpacity={isLogin ? 0.95 : 0.45}
        />
        <circle cx="532" cy="52" r="3.5" fill="var(--color-accent)" />
      </motion.g>

      {/* Endpoint ring: New (matches right ring of logo) */}
      <motion.g
        animate={{ opacity: !isLogin ? 1 : 0.35 }}
        transition={highlightTransition}
      >
        <circle
          cx="532"
          cy="168"
          r="10"
          stroke="var(--color-ink)"
          strokeWidth="1.75"
          strokeOpacity={!isLogin ? 0.95 : 0.45}
        />
        <circle cx="532" cy="168" r="3.5" fill="var(--color-purple)" />
      </motion.g>

      {/* Minimal path labels */}
      <motion.text
        x="408"
        y="36"
        fontSize="12"
        fontFamily="Inter, system-ui, sans-serif"
        fill="var(--color-accent)"
        animate={{ opacity: isLogin ? 1 : 0.4 }}
        transition={highlightTransition}
      >
        Returning
      </motion.text>
      <motion.text
        x="408"
        y="196"
        fontSize="12"
        fontFamily="Inter, system-ui, sans-serif"
        fill="var(--color-purple)"
        animate={{ opacity: !isLogin ? 1 : 0.4 }}
        transition={highlightTransition}
      >
        New timeline
      </motion.text>
    </svg>
  );
}
