// src/services/settingsService.js

const PROFILE_KEY = "parallel.profile";
const SETTINGS_KEY = "parallel.settings";

export const DEFAULT_PROFILE = {
  name: "",
  role: "Explorer",
  email: "",
  joined: "",
  bio: "",
  avatar: "",
};

export const DEFAULT_SETTINGS = {
  theme: "dark", // "dark" | "dim" | "auto"
  notifications: {
    universeUpdates: true,
    explorationTips: true,
    productUpdates: false,
    marketingOffers: false,
  },
  privacy: {
    dataSharing: true,
  },
};

export const settingsService = {
  getProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return DEFAULT_PROFILE;
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_PROFILE;
    }
  },

  saveProfile(profile) {
    try {
      const merged = { ...this.getProfile(), ...profile };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent("parallel:profile-updated", { detail: merged }));
      return merged;
    } catch (err) {
      console.error("[settingsService] Error saving profile:", err);
      return profile;
    }
  },

  getSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        notifications: { ...DEFAULT_SETTINGS.notifications, ...(parsed.notifications || {}) },
        privacy: { ...DEFAULT_SETTINGS.privacy, ...(parsed.privacy || {}) },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings) {
    try {
      const merged = { ...this.getSettings(), ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
      if (merged.theme) {
        this.applyTheme(merged.theme);
      }
      window.dispatchEvent(new CustomEvent("parallel:settings-updated", { detail: merged }));
      return merged;
    } catch (err) {
      console.error("[settingsService] Error saving settings:", err);
      return settings;
    }
  },

  applyTheme(theme) {
    let effectiveTheme = theme;
    if (theme === "auto") {
      const isDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      effectiveTheme = isDark ? "dark" : "dim";
    }

    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.setAttribute("data-theme", effectiveTheme);
    }
  },

  initTheme() {
    const s = this.getSettings();
    this.applyTheme(s.theme || "dark");
  },

  getStorageUsage() {
    try {
      if (typeof window === "undefined" || !window.localStorage) {
        return { bytes: 0, formatted: "0 B", quotaBytes: 5 * 1024 * 1024, percent: 0 };
      }
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          total += (localStorage.getItem(key) || "").length * 2; // ~2 bytes per UTF-16 character
        }
      }
      const quotaBytes = 5 * 1024 * 1024; // Typical 5 MB browser LocalStorage limit
      const percent = Math.min(100, Math.round((total / quotaBytes) * 100));
      let formatted = `${total} B`;
      if (total >= 1024 * 1024) {
        formatted = `${(total / (1024 * 1024)).toFixed(1)} MB`;
      } else if (total >= 1024) {
        formatted = `${(total / 1024).toFixed(1)} KB`;
      }
      return { bytes: total, formatted, quotaBytes, percent };
    } catch {
      return { bytes: 0, formatted: "0 B", quotaBytes: 5 * 1024 * 1024, percent: 0 };
    }
  },

  exportAllData() {
    try {
      const exportData = {
        exportedAt: new Date().toISOString(),
        version: "1.0.0",
        app: "PARALLEL Multiverse Exploration System",
        profile: this.getProfile(),
        settings: this.getSettings(),
        localStorageDump: {},
      };

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("parallel")) {
          try {
            exportData.localStorageDump[key] = JSON.parse(localStorage.getItem(key));
          } catch {
            exportData.localStorageDump[key] = localStorage.getItem(key);
          }
        }
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `parallel-multiverse-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch (err) {
      console.error("[settingsService] Export failed:", err);
      return false;
    }
  },

  clearAllData() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("parallel")) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      return true;
    } catch (err) {
      console.error("[settingsService] Clear failed:", err);
      return false;
    }
  },
};
