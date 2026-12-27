// FrontEnd/src/pages/SentenceAuth.jsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { ParallelLogo } from "../components/common/ParallelLogo";
import { Button } from "../components/common/Button";
import { SentenceBlank } from "../components/auth/SentenceBlank";
import { useAuth } from "../context/AuthContext";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field, values, mode) {
  if (field === "name" && mode === "signup") {
    return values.name.trim() ? "" : "Enter your name.";
  }
  if (field === "email") {
    const clean = values.email.trim();
    if (!clean) return "Enter your email address.";
    if (!EMAIL_RE.test(clean)) return "Enter a valid email address.";
    return "";
  }
  if (field === "password") {
    if (!values.password) return mode === "signup" ? "Create a password." : "Enter your password.";
    if (values.password.length < 8) return "Use at least 8 characters.";
    return "";
  }
  if (field === "confirmPassword" && mode === "signup") {
    if (!values.confirmPassword) return "Confirm your password.";
    if (values.password !== values.confirmPassword) return "Passwords do not match.";
    return "";
  }
  return "";
}

function getFieldOrder(mode) {
  return mode === "signup"
    ? ["name", "email", "password", "confirmPassword"]
    : ["email", "password"];
}

export default function SentenceAuth() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const {
    isAuthenticated,
    isConfigured,
    loading,
    login,
    signup,
    authTransition,
    triggerAuthTransition,
  } = useAuth();

  const mode = location.pathname === "/signup" ? "signup" : "login";
  const isLogin = mode === "login";
  const accentColor = isLogin ? "#C8E9A9" : "#9678C9";

  // Redirect already signed-in users away from /login or /signup (unless transition is running)
  useEffect(() => {
    if (!loading && isAuthenticated && !authTransition) {
      navigate("/dashboard", { replace: true });
    }
  }, [loading, isAuthenticated, authTransition, navigate]);

  // Form state preserved across mode switches (email kept, passwords cleared)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);
  const prevModeRef = useRef(mode);

  const refMap = {
    name: nameRef,
    email: emailRef,
    password: passwordRef,
    confirmPassword: confirmRef,
  };

  // Clear passwords, errors & touched state when switching between /login and /signup (keep email!)
  useEffect(() => {
    if (prevModeRef.current !== mode) {
      prevModeRef.current = mode;
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setTouched({});
      setErrors({});
      setSubmitError("");
      setVerificationEmail("");
    }
  }, [mode]);

  const values = { name, email, password, confirmPassword };
  const fieldOrder = getFieldOrder(mode);

  // Show one plain error at a time (first failing field in sentence order)
  let activeErrorField = null;
  let activeErrorMessage = "";
  if (submitError) {
    activeErrorMessage = submitError;
  } else {
    for (const f of fieldOrder) {
      if (errors[f]) {
        activeErrorField = f;
        activeErrorMessage = errors[f];
        break;
      }
    }
  }

  const errorId = "sentence-auth-error";

  const handleFieldChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (field === "confirmPassword") setConfirmPassword(value);
    setSubmitError("");

    const nextValues = { ...values, [field]: value };
    if (touched[field] || errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, nextValues, mode) }));
    }
    if (field === "password" && mode === "signup" && (touched.confirmPassword || errors.confirmPassword)) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateField("confirmPassword", nextValues, mode),
      }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateField(field, values, mode);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const isFieldValid = (field) => {
    const val = values[field];
    if (!val) return false;
    return !validateField(field, values, mode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || fadingOut) return;
    setSubmitError("");

    const nextTouched = {};
    const nextErrors = {};
    let firstInvalid = null;

    for (const f of fieldOrder) {
      nextTouched[f] = true;
      const msg = validateField(f, values, mode);
      nextErrors[f] = msg;
      if (!firstInvalid && msg) firstInvalid = f;
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (firstInvalid) {
      refMap[firstInvalid]?.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login({ email, password });
        setFadingOut(true);
        triggerAuthTransition({ mode, to: "/dashboard" });
      } else {
        const result = await signup({ name, email, password });
        if (result?.needsEmailConfirmation) {
          setVerificationEmail(email.trim());
          setPassword("");
          setConfirmPassword("");
          setSubmitting(false);
          return;
        }
        setFadingOut(true);
        triggerAuthTransition({ mode, to: "/dashboard" });
      }
    } catch (err) {
      setFadingOut(false);
      setSubmitError(err?.message || "Something went wrong. Try again.");
      setSubmitting(false);
    }
  };

  // Word-by-word animated wrapper (total rewrite < 500ms)
  const wordContainer = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.018,
      },
    },
    exit: {
      opacity: 0,
      transition: { duration: prefersReducedMotion ? 0 : 0.1 },
    },
  };

  const wordItem = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    show: {
      opacity: 1,
      y: 0,
      transition: prefersReducedMotion
        ? { duration: 0 }
        : { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const words = (text, prefix) =>
    text.split(" ").map((w, i) => (
      <motion.span key={`${prefix}-${i}`} variants={wordItem} className="inline-block mr-[0.26em]">
        {w}
      </motion.span>
    ));

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-paper text-ink font-sans flex flex-col">
      {/* Top bar: logo left, Sign in / Create account text switch right */}
      <header className="shrink-0 w-full px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8 [@media(max-height:660px)]:pt-4 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center group focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-md"
        >
          <ParallelLogo size="md" />
        </Link>

        <nav aria-label="Authentication mode" className="flex items-center gap-2 text-xs sm:text-sm">
          <Link
            to="/login"
            aria-current={isLogin ? "page" : undefined}
            className={`transition-colors focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-sm ${
              isLogin ? "text-accent font-medium" : "text-muted hover:text-ink"
            }`}
          >
            Sign in
          </Link>
          <span className="text-rule select-none" aria-hidden="true">
            /
          </span>
          <Link
            to="/signup"
            aria-current={!isLogin ? "page" : undefined}
            className={`transition-colors focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-4 rounded-sm ${
              !isLogin ? "text-purple font-medium" : "text-muted hover:text-ink"
            }`}
          >
            Create account
          </Link>
        </nav>
      </header>

      {/* Main centered sentence form */}
      <main className="flex-1 w-full flex items-center justify-center px-6 sm:px-10 lg:px-14 py-4 [@media(max-height:660px)]:py-2 min-h-0">
        <motion.form
          onSubmit={handleSubmit}
          noValidate
          animate={{ opacity: fadingOut ? 0 : 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="w-full max-w-[1000px] flex flex-col items-start"
        >
          <div className="w-full min-h-0">
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.p
                  key="login-sentence"
                  variants={wordContainer}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="font-syne text-muted text-[22px] sm:text-[clamp(26px,3.6vw,52px)] [@media(max-height:660px)]:text-[20px] [@media(max-height:660px)]:sm:text-[clamp(22px,3.2vw,38px)] leading-[1.6] tracking-tight text-left"
                >
                  <span className="block sm:inline">
                    {words("I'm back.", "l-intro")}
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("My email is", "l-email")}{" "}
                    <SentenceBlank
                      ref={emailRef}
                      id="login-email"
                      name="email"
                      type="email"
                      label="Email address"
                      autoComplete="email"
                      placeholder="you@mail.com"
                      value={email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={() => handleFieldBlur("email")}
                      accentColor={accentColor}
                      isValid={isFieldValid("email")}
                      hasError={Boolean(errors.email)}
                      describedBy={activeErrorField === "email" ? errorId : undefined}
                      minWidthClass="min-w-[6.2em]"
                    />
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("and my password is", "l-pass")}{" "}
                    <SentenceBlank
                      ref={passwordRef}
                      id="login-password"
                      name="password"
                      label="Password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => handleFieldChange("password", e.target.value)}
                      onBlur={() => handleFieldBlur("password")}
                      accentColor={accentColor}
                      isValid={isFieldValid("password")}
                      hasError={Boolean(errors.password)}
                      describedBy={activeErrorField === "password" ? errorId : undefined}
                      minWidthClass="min-w-[5.2em]"
                      showPasswordToggle
                      passwordVisible={showPassword}
                      onTogglePassword={() => setShowPassword((prev) => !prev)}
                    />
                    <motion.span variants={wordItem} className="inline-block">
                      .
                    </motion.span>
                  </span>
                </motion.p>
              ) : (
                <motion.p
                  key="signup-sentence"
                  variants={wordContainer}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="font-syne text-muted text-[20px] sm:text-[clamp(24px,3.1vw,44px)] [@media(max-height:660px)]:text-[18px] [@media(max-height:660px)]:sm:text-[clamp(20px,2.7vw,34px)] leading-[1.58] [@media(max-height:660px)]:leading-[1.45] tracking-tight text-left"
                >
                  <span className="block sm:inline">
                    {words("What if I started over?", "s-intro")}
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("My name is", "s-name")}{" "}
                    <SentenceBlank
                      ref={nameRef}
                      id="signup-name"
                      name="name"
                      type="text"
                      label="Full name"
                      autoComplete="name"
                      placeholder="your name"
                      value={name}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      onBlur={() => handleFieldBlur("name")}
                      accentColor={accentColor}
                      isValid={isFieldValid("name")}
                      hasError={Boolean(errors.name)}
                      describedBy={activeErrorField === "name" ? errorId : undefined}
                      minWidthClass="min-w-[4.8em]"
                    />
                    <motion.span variants={wordItem} className="inline-block mr-[0.26em]">
                      ,
                    </motion.span>
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("you can reach me at", "s-email")}{" "}
                    <SentenceBlank
                      ref={emailRef}
                      id="signup-email"
                      name="email"
                      type="email"
                      label="Email address"
                      autoComplete="email"
                      placeholder="you@mail.com"
                      value={email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={() => handleFieldBlur("email")}
                      accentColor={accentColor}
                      isValid={isFieldValid("email")}
                      hasError={Boolean(errors.email)}
                      describedBy={activeErrorField === "email" ? errorId : undefined}
                      minWidthClass="min-w-[6.2em]"
                    />
                    <motion.span variants={wordItem} className="inline-block mr-[0.26em]">
                      ,
                    </motion.span>
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("my password is", "s-pass")}{" "}
                    <SentenceBlank
                      ref={passwordRef}
                      id="signup-password"
                      name="password"
                      label="Password"
                      autoComplete="new-password"
                      placeholder="8+ chars"
                      value={password}
                      onChange={(e) => handleFieldChange("password", e.target.value)}
                      onBlur={() => handleFieldBlur("password")}
                      accentColor={accentColor}
                      isValid={isFieldValid("password")}
                      hasError={Boolean(errors.password)}
                      describedBy={activeErrorField === "password" ? errorId : undefined}
                      minWidthClass="min-w-[5.2em]"
                      showPasswordToggle
                      passwordVisible={showPassword}
                      onTogglePassword={() => setShowPassword((prev) => !prev)}
                    />
                    <motion.span variants={wordItem} className="inline-block mr-[0.26em]">
                      ,
                    </motion.span>
                  </span>{" "}
                  <span className="block sm:inline">
                    {words("and I'll type it again:", "s-conf")}{" "}
                    <SentenceBlank
                      ref={confirmRef}
                      id="signup-confirm-password"
                      name="confirmPassword"
                      label="Confirm password"
                      autoComplete="new-password"
                      placeholder="confirm"
                      value={confirmPassword}
                      onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                      onBlur={() => handleFieldBlur("confirmPassword")}
                      accentColor={accentColor}
                      isValid={isFieldValid("confirmPassword")}
                      hasError={Boolean(errors.confirmPassword)}
                      describedBy={activeErrorField === "confirmPassword" ? errorId : undefined}
                      minWidthClass="min-w-[4.6em]"
                      showPasswordToggle
                      passwordVisible={showPassword}
                      onTogglePassword={() => setShowPassword((prev) => !prev)}
                    />
                    <motion.span variants={wordItem} className="inline-block">
                      .
                    </motion.span>
                  </span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Reserved single error / verification status line */}
          <p
            id={errorId}
            role={activeErrorMessage ? "alert" : verificationEmail ? "status" : undefined}
            className={`mt-6 [@media(max-height:660px)]:mt-3 min-h-[22px] text-sm leading-snug ${
              verificationEmail ? "text-accent" : "text-error"
            }`}
          >
            {verificationEmail ? (
              <>
                Check {verificationEmail} to verify your account, then{" "}
                <Link to="/login" className="underline text-ink hover:text-accent">
                  sign in
                </Link>
                .
              </>
            ) : (
              activeErrorMessage || "\u00A0"
            )}
          </p>

          {/* Submit pill button + Supabase notice */}
          <div className="mt-4 [@media(max-height:660px)]:mt-2 flex flex-wrap items-center gap-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              pill
              disabled={submitting || fadingOut || !isConfigured}
              className="px-7 h-[48px] [@media(max-height:660px)]:h-[42px]"
            >
              {submitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              <span>
                {submitting
                  ? isLogin
                    ? "Signing in..."
                    : "Creating account..."
                  : isLogin
                  ? "Sign in"
                  : "Create account"}
              </span>
            </Button>

            <span className="text-xs text-muted">
              {isConfigured
                ? "Secured by Supabase Auth."
                : "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY."}
            </span>
          </div>
        </motion.form>
      </main>
    </div>
  );
}
