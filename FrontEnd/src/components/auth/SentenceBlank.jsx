// FrontEnd/src/components/auth/SentenceBlank.jsx
import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

/**
 * Inline auto-growing sentence blank with a 2px animated underline.
 * - Grows with the text using a mirrored invisible sizer span.
 * - Keeps minimum and maximum widths so it never overflows.
 * - Visually hidden label linked via htmlFor/id for full accessibility.
 */
export const SentenceBlank = React.forwardRef(function SentenceBlank(
  {
    id,
    name,
    label,
    type = "text",
    autoComplete,
    placeholder,
    value,
    onChange,
    onBlur,
    accentColor = "#C8E9A9",
    isValid = false,
    hasError = false,
    describedBy,
    minWidthClass = "min-w-[5.2em]",
    showPasswordToggle = false,
    passwordVisible = false,
    onTogglePassword,
  },
  ref
) {
  const prefersReducedMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);

  const effectiveType = showPasswordToggle ? (passwordVisible ? "text" : "password") : type;
  const mirrorText = value
    ? showPasswordToggle && !passwordVisible
      ? "•".repeat(value.length)
      : value
    : placeholder;

  const isLit = focused || (isValid && !hasError);
  const lineColor = hasError ? "#F43F5E" : accentColor;

  return (
    <span className="relative inline-flex items-baseline align-baseline max-w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>

      <span
        className={`relative inline-grid items-baseline max-w-full ${minWidthClass} ${
          showPasswordToggle ? "pr-[1.3em]" : ""
        }`}
      >
        {/* Invisible sizer mirrors typed text or placeholder to auto-grow width */}
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 invisible whitespace-pre pointer-events-none select-none overflow-hidden font-syne tracking-tight"
        >
          {mirrorText || " "}
        </span>

        <input
          ref={ref}
          id={id}
          name={name}
          type={effectiveType}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          aria-invalid={hasError ? "true" : undefined}
          aria-describedby={describedBy}
          spellCheck={type === "email" || showPasswordToggle ? false : undefined}
          autoCapitalize={type === "email" || showPasswordToggle ? "none" : undefined}
          className="sentence-blank col-start-1 row-start-1 w-full bg-transparent border-0 p-0 text-ink placeholder:text-muted/35 font-syne tracking-tight leading-[inherit] focus:outline-none focus-visible:outline-none"
          style={{ caretColor: accentColor }}
        />

        {/* Password show/hide button inside blank */}
        {showPasswordToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={passwordVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={passwordVisible}
            className="absolute right-0 bottom-[0.18em] p-1 text-muted/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-focus rounded-sm transition-colors cursor-pointer"
          >
            {passwordVisible ? (
              <EyeOff className="w-[0.45em] h-[0.45em] min-w-[16px] min-h-[16px]" aria-hidden="true" />
            ) : (
              <Eye className="w-[0.45em] h-[0.45em] min-w-[16px] min-h-[16px]" aria-hidden="true" />
            )}
          </button>
        )}

        {/* Base 2px underline */}
        <span
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-[0.04em] h-[2px] bg-rule pointer-events-none"
        />

        {/* Animated active underline (draws from left on focus / stays lit when valid or error) */}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ scaleX: isLit || hasError ? 1 : 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
          }
          style={{
            backgroundColor: lineColor,
            transformOrigin: "left center",
          }}
          className="absolute left-0 right-0 bottom-[0.04em] h-[2px] pointer-events-none"
        />
      </span>
    </span>
  );
});
