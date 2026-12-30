// FrontEnd/src/context/AuthContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { supabase, isSupabaseConfigured } from "../services/supabaseClient";
import { settingsService } from "../services/settingsService";

const AuthContext = createContext(null);

function normalizeSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const metaName = sbUser.user_metadata?.full_name || sbUser.user_metadata?.name || "";
  return {
    ...sbUser,
    name: metaName,
    email: sbUser.email || "",
  };
}

function formatSupabaseError(err) {
  const msg = err?.message || "";
  const lower = msg.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (lower.includes("email not confirmed")) {
    return "Verify your email address before signing in.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try signing in.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Too many attempts right now. Wait a moment and try again.";
  }
  return msg || "Authentication failed. Try again.";
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  // Transition overlay state rendered ABOVE <Routes> so it persists through route changes
  const [authTransition, setAuthTransition] = useState(null);
  const transitionTimersRef = useRef([]);

  const clearTransitionTimers = useCallback(() => {
    transitionTimersRef.current.forEach((t) => clearTimeout(t));
    transitionTimersRef.current = [];
  }, []);

  useEffect(() => clearTransitionTimers, [clearTransitionTimers]);

  // Clear any legacy demo session key so Supabase is the single source of truth
  useEffect(() => {
    try {
      localStorage.removeItem("parallel.demo.session");
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Load real Supabase session and subscribe to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (!error && data?.session) {
        const nextUser = normalizeSupabaseUser(data.session.user);
        setSession(data.session);
        setUser(nextUser);
        if (nextUser?.email) {
          settingsService.saveProfile(
            nextUser.name ? { name: nextUser.name, email: nextUser.email } : { email: nextUser.email }
          );
        }
      } else {
        setSession(null);
        setUser(null);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;

      const nextUser = normalizeSupabaseUser(nextSession?.user ?? null);
      setSession(nextSession ?? null);
      setUser(nextUser);
      setLoading(false);

      if (nextUser?.email) {
        settingsService.saveProfile(
          nextUser.name ? { name: nextUser.name, email: nextUser.email } : { email: nextUser.email }
        );
      }

      if (event === "PASSWORD_RECOVERY" && window.location.pathname !== "/reset-password") {
        navigate("/reset-password", { replace: true });
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [navigate]);

  const ensureConfigured = () => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to FrontEnd/.env."
      );
    }
  };

  const login = useCallback(async ({ email, password }) => {
    ensureConfigured();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || "").trim(),
      password,
    });
    if (error) {
      throw new Error(formatSupabaseError(error));
    }
    const nextUser = normalizeSupabaseUser(data.user);
    setSession(data.session);
    setUser(nextUser);
    if (nextUser?.email) {
      settingsService.saveProfile({ email: nextUser.email });
    }
    return { session: data.session, user: nextUser };
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    ensureConfigured();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: cleanName,
          name: cleanName,
        },
      },
    });
    if (error) {
      throw new Error(formatSupabaseError(error));
    }

    const nextUser = normalizeSupabaseUser(data.user);
    if (data.session) {
      setSession(data.session);
      setUser(nextUser);
      settingsService.saveProfile({ name: cleanName, email: cleanEmail });
    }
    return {
      session: data.session,
      user: nextUser,
      needsEmailConfirmation: !data.session,
    };
  }, []);

  const logout = useCallback(async () => {
    clearTransitionTimers();
    setAuthTransition(null);
    try {
      localStorage.removeItem("parallel.demo.session");
    } catch {
      // Ignore storage errors
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(formatSupabaseError(error));
    }
    setSession(null);
    setUser(null);
  }, [clearTransitionTimers]);

  /**
   * Triggers the ~900ms transition overlay mounted above <Routes>:
   *  - line crosses screen (0–240ms)
   *  - curtains cover screen (240–440ms)
   *  - navigate(to, { replace: true }) at 440ms
   *  - curtains open from middle revealing destination (440–920ms)
   *  - cleared at 920ms so clicks are never blocked
   */
  const triggerAuthTransition = useCallback(
    ({ mode = "login", to = "/dashboard" } = {}) => {
      clearTransitionTimers();
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        setAuthTransition({ phase: "fade", mode, color: mode === "signup" ? "#9678C9" : "#C8E9A9" });
        transitionTimersRef.current.push(
          setTimeout(() => {
            navigate(to, { replace: true });
          }, 90),
          setTimeout(() => {
            setAuthTransition(null);
          }, 220)
        );
        return;
      }

      const color = mode === "signup" ? "#9678C9" : "#C8E9A9";
      setAuthTransition({ phase: "line", mode, color });

      transitionTimersRef.current.push(
        setTimeout(() => {
          setAuthTransition({ phase: "cover", mode, color });
        }, 240),
        setTimeout(() => {
          navigate(to, { replace: true });
          setAuthTransition({ phase: "open", mode, color });
        }, 440),
        setTimeout(() => {
          setAuthTransition(null);
        }, 920)
      );
    },
    [clearTransitionTimers, navigate]
  );

  const value = useMemo(
    () => ({
      session,
      user,
      accessToken: session?.access_token ?? null,
      loading,
      isAuthenticated: Boolean(user),
      isConfigured: isSupabaseConfigured,
      authTransition,
      triggerAuthTransition,
      login,
      signup,
      logout,
      // Backwards-compatible aliases
      signIn: login,
      signUp: signup,
      signOut: logout,

      async requestPasswordReset(email) {
        ensureConfigured();
        const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw new Error(formatSupabaseError(error));
        return data;
      },

      async updatePassword(newPassword) {
        ensureConfigured();
        const { data, error } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (error) throw new Error(formatSupabaseError(error));
        return data;
      },

      async resendVerification(email) {
        ensureConfigured();
        const { data, error } = await supabase.auth.resend({
          type: "signup",
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
          },
        });
        if (error) throw new Error(formatSupabaseError(error));
        return data;
      },
    }),
    [session, user, loading, authTransition, triggerAuthTransition, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
