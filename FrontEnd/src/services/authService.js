// FrontEnd/src/services/authService.js
// Demo client-side auth service. Designed with the same async shape as a real
// provider so it can be replaced later without changing the UI components.
// Passwords are NEVER stored anywhere (not in memory, not in localStorage).

import { settingsService } from "./settingsService";

const SESSION_KEY = "parallel.demo.session";

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function saveSession(session, { includeName = false } = {}) {
  const safeSession = {
    id: session.id,
    name: session.name || "",
    email: session.email,
    createdAt: session.createdAt,
    demo: true,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
  } catch {
    // Ignore storage quota / privacy-mode errors gracefully
  }
  settingsService.saveProfile(
    includeName
      ? { name: safeSession.name, email: safeSession.email }
      : { email: safeSession.email }
  );
  return safeSession;
}

export const authService = {
  getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.email !== "string") return null;
      return parsed;
    } catch {
      return null;
    }
  },

  async login({ email, password }) {
    await delay(350);
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Enter a valid email address.");
    }
    if (!password || String(password).length < 8) {
      throw new Error("Use at least 8 characters for your password.");
    }

    const existing = settingsService.getProfile();
    const session = saveSession(
      {
        id: createId(),
        name: existing.email?.toLowerCase() === cleanEmail ? existing.name : "",
        email: cleanEmail,
        createdAt: new Date().toISOString(),
      },
      { includeName: false }
    );

    return { session };
  },

  async signup({ name, email, password }) {
    await delay(380);
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName) {
      throw new Error("Enter your name.");
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error("Enter a valid email address.");
    }
    if (!password || String(password).length < 8) {
      throw new Error("Use at least 8 characters for your password.");
    }

    const session = saveSession(
      {
        id: createId(),
        name: cleanName,
        email: cleanEmail,
        createdAt: new Date().toISOString(),
      },
      { includeName: true }
    );

    return { session };
  },

  async logout() {
    await delay(150);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    return true;
  },
};
