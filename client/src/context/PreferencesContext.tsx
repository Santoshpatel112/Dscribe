import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { patientService } from "@/services/patientService";

export type TableDensity = "comfortable" | "compact";
export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface PreferencesState {
  defaultPageSize: number;
  tableDensity: TableDensity;
  sidebarCollapsed: boolean;
  themePreference: ThemePreference;
}

interface PreferencesContextValue extends PreferencesState {
  resolvedTheme: ResolvedTheme;
  setDefaultPageSize: (size: number) => void;
  setTableDensity: (density: TableDensity) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setThemePreference: (theme: ThemePreference) => void;
  toggleTheme: () => void;
}

const THEME_FOUC_KEY = "color-scheme";
const SETTINGS_SYNC_CHANNEL = "dscribe_settings_sync_v1";

function getSystemTheme(): ResolvedTheme {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return "light";
}

function readThemeHint(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(THEME_FOUC_KEY);
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // Ignore storage read errors.
  }
  return "system";
}

function syncThemeFoucHint(theme: ThemePreference) {
  try {
    if (theme === "system") {
      window.localStorage.removeItem(THEME_FOUC_KEY);
    } else {
      window.localStorage.setItem(THEME_FOUC_KEY, theme);
    }
  } catch {
    // Ignore storage write errors.
  }
}

function applyThemeToDocument(resolved: ResolvedTheme, preference: ThemePreference) {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute(
      "content",
      preference === "system" ? "light dark" : preference
    );
  }
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined
);

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<PreferencesState>(() => ({
    defaultPageSize: 10,
    tableDensity: "comfortable",
    sidebarCollapsed: false,
    themePreference: readThemeHint(),
  }));
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);
  const hasUserMutated = useRef(false);

  const resolvedTheme: ResolvedTheme =
    prefs.themePreference === "system" ? systemTheme : prefs.themePreference;

  useEffect(() => {
    applyThemeToDocument(resolvedTheme, prefs.themePreference);
  }, [resolvedTheme, prefs.themePreference]);

  // Load canonical workspace settings from MongoDB on mount and when SSE signals changes.
  useEffect(() => {
    let active = true;
    const loadFromMongo = async (force = false) => {
      try {
        const remote = await patientService.getSettings();
        if (!active || (!force && hasUserMutated.current)) return;
        const next: PreferencesState = {
          defaultPageSize: [10, 20, 50].includes(remote.default_page_size)
            ? remote.default_page_size
            : 10,
          tableDensity:
            remote.table_density === "compact" ? "compact" : "comfortable",
          sidebarCollapsed: Boolean(remote.sidebar_collapsed),
          themePreference:
            remote.theme_preference === "light" || remote.theme_preference === "dark"
              ? remote.theme_preference
              : "system",
        };
        syncThemeFoucHint(next.themePreference);
        setPrefs(next);
      } catch {
        // Keep current state if backend is momentarily unreachable.
      }
    };
    void loadFromMongo(false);

    const handleRemoteSettingsSync = () => {
      void loadFromMongo(true);
    };
    window.addEventListener("dscribe:settings-sync", handleRemoteSettingsSync);
    return () => {
      active = false;
      window.removeEventListener("dscribe:settings-sync", handleRemoteSettingsSync);
    };
  }, []);

  // Listen to OS color-scheme changes & cross-tab settings sync.
  useEffect(() => {
    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    media?.addEventListener?.("change", handleMediaChange);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        channel = new BroadcastChannel(SETTINGS_SYNC_CHANNEL);
        channel.onmessage = (event) => {
          const next = event.data as PreferencesState | undefined;
          if (next) {
            syncThemeFoucHint(next.themePreference);
            setPrefs(next);
          }
        };
      } catch {
        channel = null;
      }
    }

    return () => {
      media?.removeEventListener?.("change", handleMediaChange);
      channel?.close();
    };
  }, []);

  const persistUpdate = (updater: (prev: PreferencesState) => PreferencesState) => {
    hasUserMutated.current = true;
    setPrefs((prev) => {
      const next = updater(prev);
      syncThemeFoucHint(next.themePreference);

      if (typeof BroadcastChannel !== "undefined") {
        try {
          const ch = new BroadcastChannel(SETTINGS_SYNC_CHANNEL);
          ch.postMessage(next);
          ch.close();
        } catch {
          // Ignore BroadcastChannel errors.
        }
      }

      void patientService
        .updateSettings({
          default_page_size: next.defaultPageSize,
          table_density: next.tableDensity,
          sidebar_collapsed: next.sidebarCollapsed,
          theme_preference: next.themePreference,
        })
        .catch(() => {
          // Ignore transient network errors; next load/save reconciles.
        });

      return next;
    });
  };

  // Two-state comfort toggle: switches opposite of currently rendered scheme,
  // reverting to "system" when returning to match current system preference.
  const toggleTheme = () => {
    const target: ResolvedTheme = resolvedTheme === "dark" ? "light" : "dark";
    const nextTheme: ThemePreference =
      target === systemTheme ? "system" : target;
    persistUpdate((p) => ({ ...p, themePreference: nextTheme }));
  };

  const value: PreferencesContextValue = {
    ...prefs,
    resolvedTheme,
    setDefaultPageSize: (defaultPageSize) =>
      persistUpdate((p) => ({ ...p, defaultPageSize })),
    setTableDensity: (tableDensity) =>
      persistUpdate((p) => ({ ...p, tableDensity })),
    setSidebarCollapsed: (sidebarCollapsed) =>
      persistUpdate((p) => ({ ...p, sidebarCollapsed })),
    toggleSidebar: () =>
      persistUpdate((p) => ({ ...p, sidebarCollapsed: !p.sidebarCollapsed })),
    setThemePreference: (themePreference) =>
      persistUpdate((p) => ({ ...p, themePreference })),
    toggleTheme,
  };

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
