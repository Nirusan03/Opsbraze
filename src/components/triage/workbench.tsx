"use client";

import { LoaderCircleIcon, PlayIcon } from "lucide-react";
import { useId, useRef, useState } from "react";

import { MetricBadge } from "@/components/triage/badges";
import { DispatchTrail, type DispatchState } from "@/components/triage/dispatch-trail";
import { JsonEditor } from "@/components/triage/json-editor";
import { JsonView } from "@/components/triage/json-view";
import { TriageResultView } from "@/components/triage/triage-result-view";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  defaultSampleId = samples[0].id,
  sampleResults,
  endpoint,
  destination,
  runLabel,
  onRun,
  className,
}: {
  samples: readonly SamplePayload[];
  defaultSampleId?: string;
  /** Results shown, and labelled as samples, until the visitor runs one. */
  sampleResults?: Readonly<Record<string, TriageResult>>;
  /** Path shown in the title bar. */
  endpoint: string;
  /** Host that receives the result. Leave out to hide the delivery trail. */
  destination?: string | null;
  runLabel: string;
  /** Throws an Error with a user-facing message when the run fails. */
  onRun: (payload: object, sampleId: string) => Promise<WorkbenchRun>;
  className?: string;
}) {
  const id = useId();
  const resultRef = useRef<HTMLDivElement>(null);
  const [sampleId, setSampleId] = useState(defaultSampleId);
  const [text, setText] = useState(() =>
    format((samples.find((sample) => sample.id === defaultSampleId) ?? samples[0]).payload),
  );
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [state, setState] = useState<State>({ phase: "idle" });
  // Lives here, so the chosen view survives the next run.
  const [view, setView] = useState("structured");

  const isRunning = state.phase === "running";
  const sampleResult = state.phase === "idle" ? sampleResults?.[sampleId] : undefined;
  const shown = state.phase === "done" ? state.run.result : sampleResult;

  function selectSample(sample: SamplePayload) {
    setSampleId(sample.id);
    setText(format(sample.payload));
    setJsonError(null);
    // The old result belongs to another payload.
    setState({ phase: "idle" });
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
    // The result starts at the top of its pane. Bring that into view when it is
    // below the fold (stacked on a phone) or scrolled past (side by side).
    const top = resultRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 64 || top > window.innerHeight * 0.6) {
      resultRef.current?.scrollIntoView({ block: "start" });
    }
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
    <div className={cn("overflow-clip bg-card shadow-surface", className)}>
      <div className="flex h-11 items-center gap-4 border-b bg-muted px-4 font-mono text-xs">
        <span aria-hidden className="flex gap-2">
          <span className="size-2.5 rounded-full bg-input" />
          <span className="size-2.5 rounded-full bg-input" />
          <span className="size-2.5 rounded-full bg-input" />
        </span>
        <p className="min-w-0 flex-1 truncate text-muted-foreground">
          <span className="text-syntax-number">POST</span> {endpoint}
        </p>
        <RunStatus state={state} isSample={Boolean(sampleResult)} />
      </div>

      {/* Fixed height side by side, so Run never moves and a long result scrolls in place. */}
      <div className="flex flex-col lg:h-[44rem] lg:flex-row">
        <div className="flex min-w-0 flex-col lg:flex-1">
          <div
            role="group"
            aria-label="Sample payloads"
            className="flex min-h-13 flex-wrap items-center gap-2 border-b px-4 py-2"
          >
            {samples.map((sample) => (
              <Button
                key={sample.id}
                type="button"
                size="sm"
                variant="ghost"
                aria-pressed={sample.id === sampleId}
                disabled={isRunning}
                onClick={() => selectSample(sample)}
                className={cn(
                  "px-2.5 text-xs",
                  sample.id === sampleId
                    ? "border-primary/40 bg-primary/12 text-foreground hover:bg-primary/20"
                    : "border-border",
                )}
              >
                {sample.label}
              </Button>
            ))}
          </div>

          <JsonEditor
            aria-label="Inbound payload, JSON"
            value={text}
            readOnly={isRunning}
            onValueChange={(value) => {
              setText(value);
              setJsonError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                void run();
              }
            }}
            aria-invalid={jsonError ? true : undefined}
            aria-describedby={jsonError ? `${id}-error` : undefined}
            className="h-80 lg:h-auto lg:min-h-0 lg:flex-1"
          />

          <div className="border-t p-4">
            {jsonError && (
              <p id={`${id}-error`} role="alert" className="mb-3 text-[13px]/5 text-critical">
                {jsonError}
              </p>
            )}
            <div className="flex items-center gap-4">
              <Button
                type="button"
                size="lg"
                className="flex-1 max-sm:h-12"
                onClick={run}
                loading={isRunning}
              >
                <PlayIcon />
                {isRunning ? "Running triage" : runLabel}
              </Button>
              <p className="hidden shrink-0 text-xs text-subtle lg:block">Cmd or Ctrl + Enter</p>
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="seam"
          data-state={sampleResult ? "sample" : state.phase}
          data-urgency={shown?.urgency}
        />

        <div
          ref={resultRef}
          className="flex min-w-0 scroll-mt-16 flex-col lg:flex-1 lg:scroll-mt-27"
          aria-live="polite"
          aria-busy={isRunning}
        >
          {shown ? (
            <Tabs value={view} onValueChange={setView} className="min-h-0 flex-1 gap-0">
              <div className="flex min-h-13 items-center justify-between gap-3 border-b px-4 py-1.5">
                <TabsList>
                  <TabsTrigger value="structured">Structured View</TabsTrigger>
                  <TabsTrigger value="raw">Raw JSON</TabsTrigger>
                </TabsList>
                {sampleResult && <MetricBadge>Sample output</MetricBadge>}
              </div>
              <TabsContent value="structured" className="min-h-0 overflow-y-auto p-4 sm:p-6">
                <TriageResultView
                  // Remount per run, so a new result settles in again.
                  key={state.phase}
                  result={shown}
                  latencyMs={state.phase === "done" ? state.run.latencyMs : null}
                />
                {state.phase === "done" && state.run.webhook?.error && (
                  <ErrorNote title="Webhook not delivered">{state.run.webhook.error}</ErrorNote>
                )}
              </TabsContent>
              <TabsContent value="raw" className="min-h-0 overflow-y-auto">
                <JsonView
                  value={state.phase === "done" ? state.run.raw : { result: shown }}
                  className="min-h-full rounded-none border-0"
                />
              </TabsContent>
            </Tabs>
          ) : (
            <>
              <div className="flex min-h-13 items-center border-b px-4 text-[13px] font-medium text-muted-foreground lg:px-6">
                Result
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                {isRunning ? (
                  <RunningPanel />
                ) : state.phase === "error" ? (
                  <ErrorNote title="Triage did not finish">{state.message}</ErrorNote>
                ) : (
                  <IdlePanel />
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {destination !== undefined && (
        <DispatchTrail state={toDispatchState(state)} destination={destination} />
      )}
    </div>
  );
}

function RunStatus({ state, isSample }: { state: State; isSample: boolean }) {
  if (state.phase === "running") {
    return (
      <span className="flex items-center gap-2 text-muted-foreground">
        <LoaderCircleIcon aria-hidden className="size-3.5 animate-spin text-primary-hover" />
        Running
      </span>
    );
  }
  if (state.phase === "done") {
    return (
      <span className="flex items-center gap-3 tabular-nums">
        <span className="text-low">200 OK</span>
        <span className="hidden text-muted-foreground sm:inline">
          {state.run.latencyMs.toLocaleString("en-US")} ms
        </span>
      </span>
    );
  }
  if (state.phase === "error") return <span className="text-critical">Failed</span>;
  return <span className="text-subtle">{isSample ? "Ready" : "Waiting for a run"}</span>;
}

function toDispatchState(state: State): DispatchState {
  if (state.phase === "done") {
    return {
      phase: "done",
      latencyMs: state.run.latencyMs,
      webhookStatus: state.run.webhook?.status ?? null,
    };
  }
  return { phase: state.phase === "error" ? "failed" : state.phase };
}

function ErrorNote({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-lg border border-critical-line bg-critical-tint p-4 first:mt-0">
      <p className="text-sm font-medium text-critical">{title}</p>
      <p className="mt-1 text-sm/[22px]">{children}</p>
    </div>
  );
}

function IdlePanel() {
  return (
    <div>
      <p className="text-sm/[22px] text-muted-foreground">
        Run the payload to fill these fields. Edit the JSON first if you like.
      </p>
      <dl className="mt-5 divide-y border-y">
        {PLACEHOLDER_FIELDS.map((field) => (
          <div key={field} className="flex items-center justify-between gap-6 py-4">
            <dt className="text-sm text-muted-foreground">{field}</dt>
            <dd aria-label="Empty" className="w-1/3 border-t border-dashed border-input" />
          </div>
        ))}
      </dl>
    </div>
  );
}

function RunningPanel() {
  return (
    <div className="space-y-6">
      <p className="sr-only">Running triage</p>
      <div>
        <Skeleton className="h-7 w-1/2" />
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-8 w-36" />
      </div>
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-44 w-full" />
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
