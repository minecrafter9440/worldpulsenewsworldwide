import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronLeft, Menu, Search, Settings, User, X } from "lucide-react";
import { useEffect, useState } from "react";

import { LogoWordmark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useNotifications } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Primary editorial sections. `topic` entries use the Google News topic route. */
export const NAV_SECTIONS = [
  { label: "Home", to: "/" as const },
  { label: "World", category: "world" },
  { label: "Politics", category: "politics" },
  { label: "Business", category: "business" },
  { label: "Technology", category: "technology" },
  { label: "Science", category: "science" },
  { label: "Health", category: "health" },
  { label: "Sports", category: "sports" },
  { label: "Entertainment", category: "entertainment" },
  { label: "Lifestyle", category: "lifestyle" },
  { label: "Climate", category: "environment" },
  { label: "Travel", topic: "Travel" },
] as const;

function NavItem({
  item,
  onNavigate,
  className,
}: {
  item: (typeof NAV_SECTIONS)[number];
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const base =
    "kicker whitespace-nowrap rounded-sm px-2 py-1.5 text-[11px] transition-colors hover:text-foreground";

  if ("to" in item) {
    const active = pathname === "/";
    return (
      <Link
        to={item.to}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(base, active ? "text-foreground" : "text-muted-foreground", className)}
      >
        {item.label}
      </Link>
    );
  }
  if ("topic" in item) {
    const active = pathname === `/topic/${item.topic}`;
    return (
      <Link
        to="/topic/$topic"
        params={{ topic: item.topic }}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(base, active ? "text-foreground" : "text-muted-foreground", className)}
      >
        {item.label}
      </Link>
    );
  }
  const active = pathname === `/category/${item.category}`;
  return (
    <Link
      to="/category/$category"
      params={{ category: item.category }}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(base, active ? "text-foreground" : "text-muted-foreground", className)}
    >
      {item.label}
    </Link>
  );
}

function IconLink({
  to,
  label,
  children,
  badge,
}: {
  to: "/search" | "/notifications" | "/settings" | "/profile";
  label: string;
  children: React.ReactNode;
  badge?: boolean;
}) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm text-foreground transition-colors hover:bg-muted"
    >
      {children}
      {badge ? <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-live" aria-hidden /> : null}
    </Link>
  );
}

export function SiteHeader({
  title,
  subtitle,
  showBack = false,
}: {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
}) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { unread } = useNotifications();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur safe-top">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2.5 lg:px-6">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="-ml-2 inline-flex h-11 w-11 items-center justify-center rounded-sm text-foreground hover:bg-muted lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        {showBack ? (
          <button
            type="button"
            onClick={() => router.history.back()}
            aria-label="Go back"
            className="hidden h-10 w-10 items-center justify-center rounded-sm text-foreground hover:bg-muted lg:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <Link to="/" className="mr-2 shrink-0" aria-label="GlobalNow home">
          <LogoWordmark />
        </Link>

        <div className="flex flex-1 items-center justify-end gap-0.5">
          <IconLink to="/search" label="Search news">
            <Search className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/notifications" label={unread ? `Notifications, ${unread} unread` : "Notifications"} badge={unread > 0}>
            <Bell className="h-[18px] w-[18px]" />
          </IconLink>
          <ThemeToggle className="hidden sm:inline-flex" />
          <IconLink to="/settings" label="Settings">
            <Settings className="h-[18px] w-[18px]" />
          </IconLink>
          <IconLink to="/profile" label="Your profile">
            <User className="h-[18px] w-[18px]" />
          </IconLink>
        </div>
      </div>

      <nav
        aria-label="Sections"
        className="hidden border-t border-border lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 lg:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_SECTIONS.map((item) => (
            <NavItem key={item.label} item={item} />
          ))}
        </div>
      </nav>


      {title ? (
        <div className="mx-auto flex max-w-7xl items-center gap-3 border-t border-border px-4 py-2 lg:px-6">
          {showBack ? (
            <button
              type="button"
              onClick={() => router.history.back()}
              aria-label="Go back"
              className="-ml-2 inline-flex h-9 w-9 items-center justify-center rounded-sm text-foreground hover:bg-muted lg:hidden"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold">{title}</p>
            {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
        </div>
      ) : null}

      {/* Mobile navigation drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-foreground/40"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-background shadow-lift">
            <div className="flex items-center justify-between border-b border-border px-4 py-3 safe-top">
              <LogoWordmark withTagline />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Sections" className="flex-1 overflow-y-auto px-2 py-3">
              <ul>
                {NAV_SECTIONS.map((item) => (
                  <li key={item.label} className="border-b border-border last:border-0">
                    <NavItem
                      item={item}
                      onNavigate={() => setOpen(false)}
                      className="block px-2 py-3.5 text-[13px] tracking-[0.08em]"
                    />
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between rounded-sm bg-muted px-3 py-2">
                <span className="text-sm font-medium">Appearance</span>
                <ThemeToggle />
              </div>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
