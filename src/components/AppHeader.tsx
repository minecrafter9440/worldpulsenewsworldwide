import { Link, useRouter } from "@tanstack/react-router";
import { Bell, ChevronLeft, Settings } from "lucide-react";

import { LogoWordmark } from "@/components/Logo";
import { DesktopNav } from "@/components/BottomNavigation";
import { useNotifications } from "@/lib/store";
import { cn } from "@/lib/utils";

export function AppHeader({
  title,
  showBack = false,
  subtitle,
  compact = false,
}: {
  title?: string;
  showBack?: boolean;
  subtitle?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const { unread } = useNotifications();
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-lg safe-top">
      <div className={cn("mx-auto flex max-w-5xl items-center gap-2 px-4", compact ? "h-14" : "h-16")}>
        {showBack ? (
          <button
            type="button"
            onClick={() => router.history.back()}
            aria-label="Go back"
            className="-ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          {title ? (
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold">{title}</h1>
              {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
            </div>
          ) : (
            <Link to="/" className="inline-flex flex-col">
              <LogoWordmark />
              <span className="pl-10 text-[11px] text-muted-foreground">{today}</span>
            </Link>
          )}
        </div>

        <DesktopNav />

        <Link
          to="/notifications"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted"
        >
          <Bell className="h-[18px] w-[18px]" />
          {unread > 0 ? (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-live" aria-hidden />
          ) : null}
        </Link>
        <Link
          to="/settings"
          aria-label="Settings"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground hover:bg-muted"
        >
          <Settings className="h-[18px] w-[18px]" />
        </Link>
      </div>
    </header>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-5xl px-4 pb-28 pt-4 md:pb-12">{children}</main>;
}
