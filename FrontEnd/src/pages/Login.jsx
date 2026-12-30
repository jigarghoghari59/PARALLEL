// FrontEnd/src/pages/Login.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "../components/common/Input";
import { Button } from "../components/common/Button";
import { authService } from "../services/authService";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLogin({ email, password }) {
  const errors = {};
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_RE.test(cleanEmail)) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Enter your password.";
  }
  return errors;
}

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    if (field === "email") setEmail(value);
    if (field === "password") setPassword(value);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const errors = validateLogin({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.login({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setFormError(err?.message || "Unable to sign in. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full flex flex-col">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-2.5 [@media(max-height:680px)]:gap-1.5"
      >
        <Input
          id="login-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => handleChange("email", e.target.value)}
          error={fieldErrors.email}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[44px] focus:border-accent"
        />

        <Input
          id="login-password"
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => handleChange("password", e.target.value)}
          error={fieldErrors.password}
          reserveErrorSpace
          className="h-[52px] [@media(max-height:680px)]:h-[44px] focus:border-accent"
          endAdornment={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="p-2 rounded-lg text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff size={16} aria-hidden="true" />
              ) : (
                <Eye size={16} aria-hidden="true" />
              )}
            </button>
          }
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
          className="w-full h-[50px] [@media(max-height:680px)]:h-[44px] mt-1"
        >
          {submitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          <span>{submitting ? "Signing in..." : "Sign in"}</span>
        </Button>
      </form>

      <p className="mt-4 [@media(max-height:680px)]:mt-3 text-xs text-muted text-center">
        New here?{" "}
        <Link
          to="/signup"
          className="text-accent hover:underline font-medium focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2 rounded-sm"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}
