import { CheckIcon, FrownIcon, MehIcon, SmileIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RunStatus } from "@/types/database";
import type { Sentiment, Urgency } from "@/types/triage";

const TONES = {
  low: "border-low-line bg-low-tint text-low",
  medium: "border-medium-line bg-medium-tint text-medium",
  high: "border-high-line bg-high-tint text-high",
  critical: "border-critical-line bg-critical-tint text-critical",
  neutral: "border-input bg-muted text-muted-foreground",
} as const;

export type Tone = keyof typeof TONES;

export function ToneBadge({
  tone,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Badge>, "variant"> & { tone: Tone }) {
  return (
    <Badge
      variant="outline"
      className={cn("flex h-6 gap-1.5 rounded-md px-2", TONES[tone], className)}
      {...props}
    />
  );
}

/** Latency, confidence, HTTP codes: monospace, so figures line up. */
export function MetricBadge({
  tone = "neutral",
  className,
  ...props
}: Omit<React.ComponentProps<typeof ToneBadge>, "tone"> & { tone?: Tone }) {
  return (
    <ToneBadge
      tone={tone}
      className={cn("font-mono text-[11px] tabular-nums", className)}
      {...props}
    />
  );
}

export function UrgencyBadge({ urgency }: { urgency: Urgency | null }) {
  if (!urgency) return <span className="text-xs text-subtle">None</span>;
  return (
    <ToneBadge tone={urgency} className="capitalize">
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {urgency}
    </ToneBadge>
  );
}

const SENTIMENT_STYLES = {
  positive: { icon: SmileIcon, tone: "low" },
  neutral: { icon: MehIcon, tone: "neutral" },
  negative: { icon: FrownIcon, tone: "critical" },
} as const;

export function SentimentBadge({ sentiment }: { sentiment: Sentiment | null }) {
  if (!sentiment) return <span className="text-xs text-subtle">None</span>;
  const { icon: Icon, tone } = SENTIMENT_STYLES[sentiment];
  return (
    <ToneBadge tone={tone} className="capitalize">
      <Icon aria-hidden />
      {sentiment}
    </ToneBadge>
  );
}

/** Success stays quiet, so a failed run is the only status that draws the eye. */
export function StatusBadge({ status }: { status: RunStatus }) {
  if (status === "success") {
    return (
      <ToneBadge tone="neutral" className="border-border">
        <CheckIcon aria-hidden className="text-low" />
        Success
      </ToneBadge>
    );
  }
  return (
    <ToneBadge tone="critical">
      <XIcon aria-hidden />
      Failed
    </ToneBadge>
  );
}

/** See the comment on pipeline_runs.webhook_status for what null and 0 mean. */
export function WebhookBadge({ status }: { status: number | null }) {
  if (status === null) return <MetricBadge>No destination</MetricBadge>;
  if (status === 0) return <MetricBadge tone="critical">No response</MetricBadge>;
  return (
    <MetricBadge tone={status >= 200 && status < 300 ? "low" : "critical"}>
      HTTP {status}
    </MetricBadge>
  );
}
