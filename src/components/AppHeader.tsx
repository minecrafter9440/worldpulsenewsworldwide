import { SiteHeader } from "@/components/SiteHeader";
import { cn } from "@/lib/utils";

/**
 * Thin wrapper preserved for existing route call-sites.
 * All chrome now lives in SiteHeader (desktop nav + mobile drawer).
 */
export function AppHeader({
  title,
  showBack = false,
  subtitle,
}: {
  title?: string;
  showBack?: boolean;
  subtitle?: string;
  compact?: boolean;
}) {
  return <SiteHeader {...(title ? { title } : {})} {...(subtitle ? { subtitle } : {})} showBack={showBack} />;
}

export function PageShell({
  children,
  className,
  width = "wide",
}: {
  children: React.ReactNode;
  className?: string;
  width?: "wide" | "reading";
}) {
  return (
    <main
      className={cn(
        "mx-auto px-4 pb-24 pt-6 md:pb-14 lg:px-6",
        width === "reading" ? "max-w-3xl" : "max-w-7xl",
        className,
      )}
    >
      {children}
    </main>
  );
}
