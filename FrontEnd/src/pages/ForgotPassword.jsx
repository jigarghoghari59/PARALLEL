// FrontEnd/src/pages/ForgotPassword.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2, Mail, RefreshCw } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { AuthInput, formatAuthError } from "../components/auth/AuthFields";
import { useAuth } from "../context/AuthContext";

export default function ForgotPassword() {
  const { requestPasswordReset, isConfigured } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendReset = async (targetEmail) => {
    setError("");
    setSubmitting(true);
    try {
      await requestPasswordReset(targetEmail);
      setSent(true);
      setCooldown(60);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid account email.");
      return;
    }
    await sendReset(cleanEmail);
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="Enter your email and we'll send you a secure password reset link."
      footer={
        <Link to="/login" className="text-accent hover:underline font-medium">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-ink flex items-start gap-3">
            <CheckCircle2 size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium">Reset link sent</p>
              <p className="text-xs text-muted leading-relaxed">
                If an account exists for{" "}
                <span className="text-ink font-medium">{email.trim()}</span>, check your inbox (and
                spam folder) for a link to choose a new password.
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={submitting || cooldown > 0}
            onClick={() => sendReset(email.trim())}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-surface border border-rule px-4 py-2.5 text-xs font-medium text-ink hover:border-accent/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                Sending again...
              </>
            ) : (
              <>
                <RefreshCw size={14} aria-hidden="true" />
                {cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend reset link"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSent(false);
              setError("");
            }}
            className="w-full text-center text-xs text-muted hover:text-ink transition-colors cursor-pointer py-1"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300 leading-relaxed"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <AuthInput
            id="reset-email"
            label="Email address"
            icon={Mail}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            placeholder="you@example.com"
          />

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-accent-ink font-semibold text-sm px-4 py-2.5 hover:bg-accent-muted active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Sending link...
              </>
            ) : (
              <>
                <Mail size={16} aria-hidden="true" />
                Send reset link
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
