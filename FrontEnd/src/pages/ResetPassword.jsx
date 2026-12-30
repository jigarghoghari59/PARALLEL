// FrontEnd/src/pages/ResetPassword.jsx
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import {
  PasswordInput,
  PasswordStrength,
  formatAuthError,
} from "../components/auth/AuthFields";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../services/supabaseClient";

function getUrlAuthError() {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const searchParams = new URLSearchParams(window.location.search);
  const error = hashParams.get("error") || searchParams.get("error");
  const errorCode = hashParams.get("error_code") || searchParams.get("error_code");
  const description =
    hashParams.get("error_description") || searchParams.get("error_description");

  if (!error && !errorCode) return "";

  const decoded = description ? decodeURIComponent(description.replace(/\+/g, " ")) : "";
  if (errorCode === "otp_expired" || decoded.toLowerCase().includes("expired")) {
    return "This password reset link has expired or has already been used. Please request a new one.";
  }
  return decoded || "This password reset link is invalid. Please request a new one.";
}

export default function ResetPassword() {
  const {
    updatePassword,
    isConfigured,
    isAuthenticated,
    isPasswordRecovery,
    clearPasswordRecovery,
    loading: authLoading,
  } = useAuth();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [linkError, setLinkError] = useState("");
  const [verifying, setVerifying] = useState(true);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const handledRef = useRef(false);

  useEffect(() => {
    if (!isConfigured || !supabase) {
      setVerifying(false);
      return undefined;
    }

    if (handledRef.current) return undefined;
    handledRef.current = true;

    let active = true;

    const verifyRecoveryLink = async () => {
      // 1. Surface explicit URL errors from Supabase (expired/invalid/used link)
      const urlErr = getUrlAuthError();
      if (urlErr) {
        if (active) {
          setLinkError(urlErr);
          setVerifying(false);
        }
        return;
      }

      const searchParams = new URLSearchParams(window.location.search);
      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");
      const code = searchParams.get("code");

      try {
        // 2. Support custom email templates using ?token_hash=...&type=recovery
        if (tokenHash && type === "recovery") {
          const { error: otpError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: "recovery",
          });
          if (otpError) throw otpError;
          window.history.replaceState({}, document.title, "/reset-password");
          if (active) {
            setReady(true);
            setVerifying(false);
          }
          return;
        }

        // 3. Check if detectSessionInUrl / implicit hash already created a session
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session) {
          if (window.location.hash || window.location.search) {
            window.history.replaceState({}, document.title, "/reset-password");
          }
          if (active) {
            setReady(true);
            setVerifying(false);
          }
          return;
        }

        // 4. Support PKCE ?code=... links if not already exchanged
        if (code) {
          const { data: exchangeData, error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
          if (exchangeData?.session) {
            window.history.replaceState({}, document.title, "/reset-password");
            if (active) {
              setReady(true);
              setVerifying(false);
            }
            return;
          }
        }

        // 5. Give Supabase a brief window to finish parsing implicit hash tokens
        await new Promise((resolve) => setTimeout(resolve, 600));
        const { data: retryData } = await supabase.auth.getSession();
        if (!active) return;

        if (retryData?.session) {
          if (window.location.hash || window.location.search) {
            window.history.replaceState({}, document.title, "/reset-password");
          }
          setReady(true);
        } else {
          setLinkError(
            "No active reset session was found. Your reset link may have expired, been opened in a different browser, or already been used."
          );
        }
      } catch (err) {
        if (!active) return;
        const msg = err?.message || "";
        if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("invalid")) {
          setLinkError(
            "This password reset link has expired or is invalid. Please request a fresh link below."
          );
        } else {
          setLinkError(formatAuthError(err));
        }
      } finally {
        if (active) setVerifying(false);
      }
    };

    verifyRecoveryLink();

    return () => {
      active = false;
    };
  }, [isConfigured]);

  // If auth state resolves to recovery/authenticated after mount, unlock the form
  useEffect(() => {
    if ((isPasswordRecovery || isAuthenticated) && !linkError && !done) {
      setReady(true);
      setVerifying(false);
    }
  }, [isPasswordRecovery, isAuthenticated, linkError, done]);

  const passwordsMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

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
      await updatePassword(password);
      clearPasswordRecovery?.();
      setDone(true);
      setTimeout(() => navigate("/explore", { replace: true }), 1500);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={done ? "Password updated" : linkError ? "Reset link expired" : "Choose a new password"}
      subtitle={
        done
          ? "Your account password has been changed successfully."
          : linkError
          ? "We couldn't verify this password reset link."
          : "Enter a strong new password for your Parallel account."
      }
      footer={
        <Link to="/login" className="text-accent hover:underline font-medium">
          Back to sign in
        </Link>
      }
    >
      {done ? (
        <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-4 text-sm text-ink flex items-start gap-3">
          <CheckCircle2 size={18} className="text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-medium">All set</p>
            <p className="text-xs text-muted">Redirecting you back to your universes...</p>
          </div>
        </div>
      ) : verifying || authLoading ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 size={22} className="animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm text-muted">Verifying your reset link...</p>
        </div>
      ) : linkError && !ready ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-xs text-red-300 leading-relaxed"
          >
            <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
            <span>{linkError}</span>
          </div>

          <Link
            to="/forgot-password"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-accent-ink font-semibold text-sm px-4 py-2.5 hover:bg-accent-muted active:scale-[0.99] transition-all"
          >
            <Mail size={16} aria-hidden="true" />
            Request a new reset link
          </Link>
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

          <div className="space-y-1.5">
            <PasswordInput
              id="new-password"
              label="New password"
              icon={Lock}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              placeholder="At least 8 characters"
            />
            <PasswordStrength password={password} />
          </div>

          <div className="space-y-1">
            <PasswordInput
              id="confirm-new-password"
              label="Confirm new password"
              icon={Lock}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError("");
              }}
              placeholder="Re-enter your new password"
              className={passwordsMismatch ? "border-red-500/60 focus:border-red-500" : ""}
            />
            {passwordsMismatch && (
              <p className="text-[11px] text-red-300">Passwords do not match yet.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !isConfigured}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-accent-ink font-semibold text-sm px-4 py-2.5 hover:bg-accent-muted active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                Updating...
              </>
            ) : (
              <>
                <KeyRound size={16} aria-hidden="true" />
                Update password
              </>
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
