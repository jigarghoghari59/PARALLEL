// FrontEnd/src/pages/ForgotPassword.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { useAuth } from "../context/AuthContext";

export default function ForgotPassword() {
  const { requestPasswordReset, isConfigured } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your account email.");
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || "Unable to send reset email. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
        <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-ink flex items-start gap-3">
          <CheckCircle2 size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-medium">Reset link sent</p>
            <p className="text-xs text-muted leading-relaxed">
              If an account exists for <span className="text-ink">{email}</span>, check your inbox
              for a link to choose a new password.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-muted mb-1.5">
              Email
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-surface border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent/60 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-accent-ink font-semibold text-sm px-4 py-2.5 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity cursor-pointer"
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
