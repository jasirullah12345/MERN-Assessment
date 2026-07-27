"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type Theme = "light" | "dark";

type UIState = {
  theme: Theme;
  mobileNavOpen: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setMobileNavOpen: (open: boolean) => void;
};

// Read the initial theme from the class the ThemeScript already applied,
// so we don't disagree with the server-rendered HTML on first paint.
function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyThemeClass(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      theme: readInitialTheme(),
      mobileNavOpen: false,
      setTheme: (theme) => {
        applyThemeClass(theme);
        set({ theme });
      },
      toggleTheme: () => {
        const next = get().theme === "dark" ? "light" : "dark";
        applyThemeClass(next);
        set({ theme: next });
      },
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
    }),
    {
      name: "loop.theme",
      partialize: (s) => ({ theme: s.theme }),
    },
  ),
);
