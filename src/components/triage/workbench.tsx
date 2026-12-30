"use client";

import { BracesIcon, LoaderCircleIcon, PlayIcon } from "lucide-react";
import { useId, useState } from "react";

import { WebhookBadge } from "@/components/triage/badges";
import { JsonView } from "@/components/triage/json-view";
import { TriageResultView } from "@/components/triage/triage-result-view";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { SamplePayload } from "@/lib/ai/presets";
import { cn } from "@/lib/utils";
import type { TriageResult } from "@/types/triage";

export type WorkbenchRun = {
  result: TriageResult;
  latencyMs: number;
  /** Full API response, shown in the raw JSON view. */
  raw: unknown;
  webhook?: { status: number | null; error: string | null };
};

type State =
  | { phase: "idle" }
  | { phase: "running" }
  | { phase: "error"; message: string }
  | { phase: "done"; run: WorkbenchRun };

const PLACEHOLDER_FIELDS = [
  "Intent",
  "Urgency",
  "Sentiment",
  "Extracted entities",
  "Recommended action",
  "Draft reply",
];

/**
 * Payload editor on the left, structured result on the right. Used by the
 * public sandbox and the dashboard simulator, which differ only in `onRun`.
 */
export function TriageWorkbench({
  samples,
  runLabel,
  onRun,
}: {
  samples: readonly SamplePayload[];
  runLabel: string;
  /** Throws an Error with a user-facing message when the run fails. */
  onRun: (payload: object, sampleId: string) => Promise<WorkbenchRun>;
}) {
  const id = useId();
  const [sampleId, setSampleId] = useState(samples[0].id);
  const [text, setText] = useState(() => format(samples[0].payload));
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [state, setState] = useState<State>({ phase: "idle" });
  const [showRaw, setShowRaw] = useState(false);

  const isRunning = state.phase === "running";

  function selectSample(sample: SamplePayload) {
    setSampleId(sample.id);
    setText(format(sample.payload));
    setJsonError(null);
  }

  async function run() {
    if (isRunning) return;
    const parsed = parsePayload(text);
    if ("error" in parsed) {
      setJsonError(parsed.error);
      return;
    }
    setJsonError(null);
    setState({ phase: "running" });
    try {
      setState({ phase: "done", run: await onRun(parsed.payload, sampleId) });
    } catch (error) {
      setState({
        phase: "error",
        message: error instanceof Error ? error.message : "The run failed. Try again.",
      });
    }
  }

  return (
    <div className="flex flex-col overflow-clip rounded-xl border bg-card lg:flex-row">
      {/* Sticky, so the payload and Run button stay in view beside a long result. */}
      <div className="flex min-w-0 flex-col p-4 sm:p-5 lg:sticky lg:top-14 lg:flex-1 lg:self-start">
        <div role="group" aria-label="Sample payloads" className="flex flex-wrap gap-1.5">
          {samples.map((sample) => (
            <Button
              key={sample.id}
              type="button"
              size="sm"
              variant={sample.id === sampleId ? "secondary" : "ghost"}
              aria-pressed={sample.id === sampleId}
              disabled={isRunning}
              onClick={() => selectSample(sample)}
              className={cn(
                "border",
                sample.id === sampleId ? "border-zinc-600" : "border-border text-muted-foreground",
              )}
            >
              {sample.label}
            </Button>
          ))}
        </div>

        <label htmlFor={`${id}-payload`} className="mt-4 mb-1.5 text-sm font-medium text-zinc-300">
          Inbound payload
        </label>
        <Textarea
          id={`${id}-payload`}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setJsonError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void run();
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-invalid={jsonError ? true : undefined}
          aria-describedby={jsonError ? `${id}-error` : undefined}
          className="field-sizing-fixed h-72 resize-none lg:h-96 bg-background font-mono text-xs leading-relaxed md:text-xs dark:bg-background"
        />
        {jsonError && (
          <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-rose-300">
            {jsonError}
          </p>
        )}
        <Button type="button" size="lg" className="mt-4" onClick={run} disabled={isRunning}>
          {isRunning ? <LoaderCircleIcon className="animate-spin" /> : <PlayIcon />}
          {isRunning ? "Running triage" : runLabel}
        </Button>
      </div>

      <div
        aria-hidden
        className="seam"
        data-state={state.phase}
        data-urgency={state.phase === "done" ? state.run.result.urgency : undefined}
      />

      <div className="min-w-0 p-4 sm:p-5 lg:min-h-[34rem] lg:flex-1" aria-live="polite" aria-busy={isRunning}>
        {state.phase === "idle" && <IdlePanel />}
        {isRunning && <RunningPanel />}
        {state.phase === "error" && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4">
            <p className="text-sm font-medium text-rose-200">Triage did not finish</p>
            <p className="mt-1 text-sm text-rose-200/80">{state.message}</p>
          </div>
        )}
        {state.phase === "done" && (
          <>
            <div className="float-right -mt-1 ml-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={showRaw}
                onClick={() => setShowRaw((current) => !current)}
              >
                <BracesIcon />
                {showRaw ? "Fields" : "Raw JSON"}
              </Button>
            </div>
            {showRaw ? (
              <div className="pt-9">
                <JsonView value={state.run.raw} className="max-h-[36rem]" />
              </div>
            ) : (
              <TriageResultView
                result={state.run.result}
                latencyMs={state.run.latencyMs}
                badges={
                  state.run.webhook && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      Webhook <WebhookBadge status={state.run.webhook.status} />
                    </span>
                  )
                }
              />
            )}
            {state.run.webhook?.error && (
              <p className="mt-4 text-sm text-rose-300">{state.run.webhook.error}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function IdlePanel() {
  return (
    <div>
      <p className="text-sm text-muted-foreground">
        Run the payload to fill these fields. Edit the JSON first if you like.
      </p>
      <dl className="mt-4 divide-y border-y">
        {PLACEHOLDER_FIELDS.map((field) => (
          <div key={field} className="flex items-center justify-between gap-6 py-3.5">
            <dt className="text-sm text-zinc-400">{field}</dt>
            <dd aria-label="Empty" className="h-px w-1/3 border-t border-dashed border-zinc-700" />
          </div>
        ))}
      </dl>
    </div>
  );
}

function RunningPanel() {
  return (
    <div className="space-y-5">
      <p className="sr-only">Running triage</p>
      <div>
        <Skeleton className="h-7 w-2/3" />
        <div className="mt-3 flex gap-1.5">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
      </div>
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}

function format(payload: unknown): string {
  return JSON.stringify(payload, null, 2);
}

function parsePayload(text: string): { payload: object } | { error: string } {
  try {
    const payload: unknown = JSON.parse(text);
    if (typeof payload !== "object" || payload === null) {
      return { error: "The payload must be a JSON object or array." };
    }
    return { payload };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    return { error: `This is not valid JSON. ${detail}` };
  }
}
