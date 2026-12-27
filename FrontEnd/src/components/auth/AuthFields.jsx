// FrontEnd/src/components/auth/AuthFields.jsx
import React, { useState } from "react";
import { Eye, EyeOff, Check, X } from "lucide-react";

const baseInputClass =
  "w-full rounded-xl bg-surface border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/55 focus:outline-none focus:border-accent/70 focus:ring-1 focus:ring-accent/25 transition-colors";

export function AuthInput({ id, label, rightAction, icon: Icon, className = "", ...props }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-medium text-muted">
          {label}
        </label>
        {rightAction}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted/70 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          className={`${baseInputClass} ${Icon ? "pl-10" : ""} ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}

export function PasswordInput({
  id,
  label,
  rightAction,
  icon: Icon,
  className = "",
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-medium text-muted">
          {label}
        </label>
        {rightAction}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted/70 pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={visible ? "text" : "password"}
          className={`${baseInputClass} ${Icon ? "pl-10" : ""} pr-10 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-muted/75 hover:text-ink transition-colors cursor-pointer"
        >
          {visible ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export function getPasswordChecks(password) {
  return [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Upper & lowercase", ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "Number or symbol", ok: /[\d\W]/.test(password) },
  ];
}

export function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = getPasswordChecks(password);
  const score = checks.filter((c) => c.ok).length;

  const strengthLabel = score <= 1 ? "Weak" : score === 2 ? "Good" : "Strong";
  const barColor = (index) => {
    if (index >= score) return "bg-rule/60";
    if (score === 1) return "bg-red-400";
    if (score === 2) return "bg-purple";
    return "bg-accent";
  };

  return (
    <div className="space-y-2 pt-0.5">
      <div className="flex items-center gap-2">
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`h-1 rounded-full transition-colors duration-200 ${barColor(i)}`}
            />
          ))}
        </div>
        <span className="text-[11px] font-medium text-muted min-w-[44px] text-right">
          {strengthLabel}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {checks.map((c) => (
          <span
            key={c.label}
            className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
              c.ok ? "text-accent" : "text-muted/75"
            }`}
          >
            {c.ok ? (
              <Check size={11} aria-hidden="true" />
            ) : (
              <X size={11} className="opacity-60" aria-hidden="true" />
            )}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function formatAuthError(err) {
  const msg = err?.message || "";
  const lower = msg.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password. Please double-check and try again.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please verify your email address before signing in. Check your inbox for the confirmation link.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts right now. Please wait a moment and try again.";
  }
  return msg || "Something went wrong. Please try again.";
}
