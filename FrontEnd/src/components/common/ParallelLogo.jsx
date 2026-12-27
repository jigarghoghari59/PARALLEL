// FrontEnd/src/components/common/ParallelLogo.jsx
import React from "react";

/**
 * Official Parallel brand mark (paired orbital rings with sage & purple cores).
 */
export function ParallelLogo({ size = "md", showWordmark = true, className = "" }) {
  const iconSizes = {
    sm: "w-7 h-4",
    md: "w-8 h-5",
    lg: "w-10 h-6",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-sm sm:text-base",
    lg: "text-lg",
  };

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <svg
        viewBox="0 0 40 24"
        className={`${iconSizes[size] || iconSizes.md} text-ink transition-transform duration-200`}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.9" />
        <circle cx="28" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.9" />
        <circle cx="12" cy="12" r="3" fill="var(--color-accent)" />
        <circle cx="28" cy="12" r="3" fill="var(--color-purple)" />
      </svg>
      {showWordmark && (
        <span
          className={`${textSizes[size] || textSizes.md} font-bold tracking-normal text-ink group-hover:text-white transition-colors`}
        >
          Parallel
        </span>
      )}
    </span>
  );
}

export default ParallelLogo;
