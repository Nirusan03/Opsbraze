import { cn } from "@/lib/utils";

/** Usage against a plan limit. Turns amber at 80% and rose past the limit. */
export function UsageMeter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const ratio = used / limit;
  const tone = ratio > 1 ? "critical" : ratio >= 0.8 ? "medium" : "primary";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span>{label}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          <span className="text-foreground">{used.toLocaleString("en-US")}</span> of{" "}
          {limit.toLocaleString("en-US")}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuenow={Math.min(used, limit)}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuetext={`${used} of ${limit}`}
        className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-accent"
      >
        <div
          className={cn("h-full rounded-full", {
            "bg-primary": tone === "primary",
            "bg-medium": tone === "medium",
            "bg-critical": tone === "critical",
          })}
          style={{ width: `${Math.min(ratio, 1) * 100}%` }}
        />
      </div>
      {ratio > 1 && <p className="mt-2 text-xs text-critical">Over the Starter limit.</p>}
    </div>
  );
}
