// FrontEnd/src/pages/SignUp.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { authService } from "../services/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignup({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name.trim()) {
    errors.name = "Enter your name.";
  }
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_RE.test(cleanEmail)) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Create a password.";
  } else if (password.length < 8) {
    errors.password = "Use at least 8 characters.";
  }
  if (!confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return errors;
}

export default function SignUp() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    if (field === "name") setName(value);
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (field === "confirmPassword") setConfirmPassword(value);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const errors = validateSignup({ name, email, password, confirmPassword });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.signup({ name, email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setFormError(err?.message || "Unable to create account. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const togglePasswordButton = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? "Hide passwords" : "Show passwords"}
      aria-pressed={showPassword}
      className="p-2 rounded-lg text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus transition-colors cursor-pointer"
    >
      {showPassword ? (
        <EyeOff size={16} aria-hidden="true" />
      ) : (
        <Eye size={16} aria-hidden="true" />
      )}
    </button>
  );

  return (
    <div className="w-full flex flex-col">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2 [@media(max-height:680px)]:gap-1"
      >
        <Input
          id="signup-name"
          name="name"
          type="text"
          label="Name"
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => handleChange("name", e.target.value)}
          error={fieldErrors.name}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[40px] focus:border-accent"
        />

        <Input
          id="signup-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => handleChange("email", e.target.value)}
          error={fieldErrors.email}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[40px] focus:border-accent"
        />

        <Input
          id="signup-password"
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => handleChange("password", e.target.value)}
          error={fieldErrors.password}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[40px] focus:border-accent"
          endAdornment={togglePasswordButton}
        />

        <Input
          id="signup-confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => handleChange("confirmPassword", e.target.value)}
          error={fieldErrors.confirmPassword}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[40px] focus:border-accent"
        />

        {formError && (
          <p role="alert" className="text-xs text-error leading-tight -mt-1">
            {formError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          pill
          disabled={submitting}
          className="w-full h-[50px] [@media(max-height:680px)]:h-[42px] mt-1"
        >
          {submitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          <span>{submitting ? "Creating account..." : "Create account"}</span>
        </Button>
      </form>

      <p className="mt-4 [@media(max-height:680px)]:mt-2.5 text-xs text-muted text-center">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-[#C4A8F0] hover:underline font-medium focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 rounded-sm"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
