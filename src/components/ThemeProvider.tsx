import { useEffect } from "react";

import { usePreferences } from "@/lib/store";

export function useAppliedTheme() {
  const { prefs } = usePreferences();

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = prefs.theme === "dark" || (prefs.theme === "system" && media.matches);
      root.classList.toggle("dark", dark);
      root.style.setProperty("--reading-size", `${1.0625 * prefs.textScale}rem`);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [prefs.theme, prefs.textScale]);

  return prefs.theme;
}

export function ThemeEffect() {
  useAppliedTheme();
  return null;
}
