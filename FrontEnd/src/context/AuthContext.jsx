// FrontEnd/src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { supabase, isSupabaseConfigured } from "../services/supabaseClient";

const AuthContext = createContext(null);

function ensureConfigured() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      "Authentication is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
    );
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (!error && data?.session) {
        setSession(data.session);
        setUser(data.session.user ?? null);
      }
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      session,
      user,
      accessToken: session?.access_token ?? null,
      loading,
      isAuthenticated: Boolean(user),
      isConfigured: isSupabaseConfigured,

      async signUp({ name, email, password }) {
        ensureConfigured();
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              full_name: name?.trim() || "",
              name: name?.trim() || "",
            },
          },
        });
        if (error) throw error;
        return data;
      },

      async signIn({ email, password }) {
        ensureConfigured();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        return data;
      },

      async signOut() {
        ensureConfigured();
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },

      async requestPasswordReset(email) {
        ensureConfigured();
        const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        return data;
      },

      async updatePassword(newPassword) {
        ensureConfigured();
        const { data, error } = await supabase.auth.updateUser({
          password: newPassword,
        });
        if (error) throw error;
        return data;
      },
    }),
    [session, user, loading]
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
