import { Moon, Sun } from "lucide-react";

import { usePreferences } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Two-state toggle (light/dark). "system" resolves to the opposite of current render. */
export function ThemeToggle({ className }: { className?: string }) {
  const { prefs, setPrefs } = usePreferences();
  const isDark =
    prefs.theme === "dark" ||
    (prefs.theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <button
      type="button"
      onClick={() => setPrefs({ theme: isDark ? "light" : "dark" })}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-muted",
        className,
      )}
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
