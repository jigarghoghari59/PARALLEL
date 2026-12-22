// FrontEnd/src/components/auth/AuthShell.jsx
import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function AuthShell({ title, subtitle, children, footer }) {
  const { isConfigured } = useAuth();

  return (
    <div className="min-h-[calc(100dvh-76px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-card border border-rule p-7 sm:p-8 shadow-xl">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-6 group">
          <svg
            className="w-5 h-5 text-ink"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M12 3v18M3 12h18" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.4" />
            <circle cx="12" cy="12" r="3" stroke="var(--color-accent)" strokeWidth="1.5" />
            <circle cx="12" cy="3" r="2" fill="var(--color-ink)" />
            <circle cx="12" cy="21" r="2" fill="var(--color-ink)" />
            <circle cx="3" cy="12" r="2" fill="var(--color-ink)" />
            <circle cx="21" cy="12" r="2" fill="var(--color-ink)" />
          </svg>
          <span className="text-sm font-semibold text-ink tracking-normal">Parallel</span>
        </Link>

        <h1 className="text-2xl font-semibold text-ink tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-muted leading-relaxed">{subtitle}</p>}

        {!isConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-200">
            <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Supabase Auth env vars are missing. Add{" "}
              <code className="font-mono">VITE_SUPABASE_URL</code> and{" "}
              <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> to enable sign-in.
            </span>
          </div>
        )}

        <div className="mt-6">{children}</div>

        {footer && (
          <div className="mt-6 pt-5 border-t border-rule text-center text-xs text-muted">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
