import { cn } from "@/lib/utils";

/** Two plates joined by a hot seam: a braze joint. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 22" aria-hidden="true" className={cn("h-5 w-auto", className)}>
      <path d="M0 2h7.5v18H0zM12.5 2H20v18h-7.5z" fill="currentColor" />
      <path d="M8.75 0h2.5v22h-2.5z" fill="var(--severity-high)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight [font-stretch:110%]">
        Opsbraze
      </span>
    </span>
  );
}
