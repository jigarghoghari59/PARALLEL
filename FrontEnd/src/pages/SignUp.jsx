// FrontEnd/src/pages/SignUp.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { useAuth } from "../context/AuthContext";

export default function SignUp() {
  const { signUp, isConfigured } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await signUp({ name, email, password });
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Unable to create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <AuthShell
        title="Check your email"
        subtitle="Your account has been created."
        footer={
          <Link to="/login" className="text-accent hover:underline font-medium">
            Back to sign in
          </Link>
        }
      >
        <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-ink flex items-start gap-3">
          <CheckCircle2 size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5">
            <p className="font-medium">Verification email sent</p>
            <p className="text-xs text-muted leading-relaxed">
              We sent a confirmation link to <span className="text-ink">{email}</span>. Open it to
              verify your email address before signing in.
            </p>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Start saving and exploring alternate timelines from any device."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="text-accent hover:underline font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="signup-name" className="block text-xs font-medium text-muted mb-1.5">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl bg-surface border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent/60 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-xs font-medium text-muted mb-1.5">
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl bg-surface border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent/60 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-xs font-medium text-muted mb-1.5">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className="w-full rounded-xl bg-surface border border-rule px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-accent/60 transition-colors"
          />
        </div>

        <div>
          <label htmlFor="signup-confirm" className="block text-xs font-medium text-muted mb-1.5">
            Confirm password
          </label>
          <input
            id="signup-confirm"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your password"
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
              Creating account...
            </>
          ) : (
            <>
              <UserPlus size={16} aria-hidden="true" />
              Create Account
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
