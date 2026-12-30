import { FrownIcon, MehIcon, SmileIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { RunStatus } from "@/types/database";
import type { Sentiment, Urgency } from "@/types/triage";

const TONES = {
  emerald: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  orange: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  zinc: "border-zinc-700 bg-zinc-800/50 text-zinc-300",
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
      className={cn("rounded-md", TONES[tone], className)}
      {...props}
    />
  );
}

const URGENCY_TONES: Record<Urgency, Tone> = {
  low: "emerald",
  medium: "amber",
  high: "orange",
  critical: "rose",
};

export function UrgencyBadge({ urgency }: { urgency: Urgency | null }) {
  if (!urgency) return <span className="text-zinc-500">None</span>;
  return (
    <ToneBadge tone={URGENCY_TONES[urgency]} className="capitalize">
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {urgency}
    </ToneBadge>
  );
}

const SENTIMENT_STYLES = {
  positive: { icon: SmileIcon, tone: "emerald" },
  neutral: { icon: MehIcon, tone: "zinc" },
  negative: { icon: FrownIcon, tone: "rose" },
} as const;

export function SentimentBadge({ sentiment }: { sentiment: Sentiment | null }) {
  if (!sentiment) return <span className="text-zinc-500">None</span>;
  const { icon: Icon, tone } = SENTIMENT_STYLES[sentiment];
  return (
    <ToneBadge tone={tone} className="capitalize">
      <Icon aria-hidden />
      {sentiment}
    </ToneBadge>
  );
}

export function StatusBadge({ status }: { status: RunStatus }) {
  return (
    <ToneBadge tone={status === "success" ? "emerald" : "rose"} className="capitalize">
      {status}
    </ToneBadge>
  );
}

/** See the comment on pipeline_runs.webhook_status for what null and 0 mean. */
export function WebhookBadge({ status }: { status: number | null }) {
  if (status === null) return <ToneBadge tone="zinc">No destination</ToneBadge>;
  if (status === 0) return <ToneBadge tone="rose">No response</ToneBadge>;
  return (
    <ToneBadge tone={status >= 200 && status < 300 ? "emerald" : "rose"}>
      HTTP {status}
    </ToneBadge>
  );
}
