import { CircleCheckIcon, CircleDashedIcon, CircleXIcon, LoaderCircleIcon } from "lucide-react";

import { MetricBadge, WebhookBadge } from "@/components/triage/badges";
import { cn } from "@/lib/utils";

export type DispatchState =
  | { phase: "idle" }
  | { phase: "running" }
  | { phase: "failed" }
  | { phase: "done"; latencyMs: number; webhookStatus: number | null };

type StepState = "waiting" | "active" | "ok" | "failed";

const STEP_ICONS = {
  waiting: <CircleDashedIcon className="text-subtle" />,
  active: <LoaderCircleIcon className="animate-spin text-primary-hover" />,
  ok: <CircleCheckIcon className="text-low" />,
  failed: <CircleXIcon className="text-critical" />,
} as const;

/** Where the last simulator run got to: triaged, then delivered downstream. */
export function DispatchTrail({
  state,
  destination,
}: {
  state: DispatchState;
  /** Host of the destination webhook, or null when none is set. */
  destination: string | null;
}) {
  const triage: StepState = { idle: "waiting", running: "active", failed: "failed", done: "ok" }[
    state.phase
  ] as StepState;

  let delivery: StepState = "waiting";
  if (state.phase === "done" && state.webhookStatus !== null) {
    delivery = state.webhookStatus >= 200 && state.webhookStatus < 300 ? "ok" : "failed";
  }

  return (
    <div className="flex flex-col gap-x-4 gap-y-3 border-t px-4 py-3.5 text-[13px] font-medium sm:flex-row sm:flex-wrap sm:items-center lg:px-6">
      <Step state={triage}>
        {{ idle: "Triage", running: "Running triage", failed: "Triage failed", done: "Triage complete" }[state.phase]}
        {state.phase === "done" && (
          <MetricBadge>{state.latencyMs.toLocaleString("en-US")} ms</MetricBadge>
        )}
      </Step>
      <span
        aria-hidden
        className={cn("hidden h-px w-8 sm:block", delivery === "ok" ? "bg-low-line" : "bg-input")}
      />
      <Step state={delivery}>
        {delivery === "ok" ? "Webhook delivered" : delivery === "failed" ? "Webhook failed" : "Webhook"}
        {state.phase === "done" && <WebhookBadge status={state.webhookStatus} />}
      </Step>
      <p className="min-w-0 truncate font-mono text-xs font-normal text-subtle sm:ml-auto">
        {destination ?? "No destination set"}
      </p>
    </div>
  );
}

function Step({ state, children }: { state: StepState; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 [&>svg]:size-4 [&>svg]:shrink-0",
        state === "waiting" && "text-muted-foreground",
      )}
    >
      {STEP_ICONS[state]}
      {children}
    </div>
  );
}
