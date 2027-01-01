"use client";

import { useState } from "react";

import { RunInspector } from "@/components/dashboard/run-inspector";
import { LocalTime } from "@/components/local-time";
import { SentimentBadge, StatusBadge, UrgencyBadge } from "@/components/triage/badges";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { PipelineRunWithPipeline } from "@/types/database";

/**
 * Runs with a slide-over inspector. Switches from a list to a table on the
 * width of its own container, so the sidebar never squeezes the columns.
 */
export function RunsTable({
  runs,
  showPipeline = true,
}: {
  runs: PipelineRunWithPipeline[];
  showPipeline?: boolean;
}) {
  // Kept separate from `open` so the content stays put during the close animation.
  const [selected, setSelected] = useState<PipelineRunWithPipeline | null>(null);
  const [open, setOpen] = useState(false);

  function inspect(run: PipelineRunWithPipeline) {
    setSelected(run);
    setOpen(true);
  }

  return (
    <div className="@container">
      <div className="overflow-hidden rounded-xl border bg-card shadow-surface">
        <ul className="divide-y @3xl:hidden">
          {runs.map((run) => (
            <RunItem key={run.id} run={run} showPipeline={showPipeline} onInspect={inspect} />
          ))}
        </ul>

        <div className="hidden @3xl:block">
          <Table className="table-fixed">
            <TableHeader>
              <TableRow className="hover:bg-transparent [&_th]:h-9 [&_th]:px-4 [&_th]:text-xs [&_th]:font-normal [&_th]:text-muted-foreground">
                <TableHead className="w-40">Time</TableHead>
                {showPipeline && <TableHead className="w-[24%]">Pipeline</TableHead>}
                <TableHead>Intent</TableHead>
                <TableHead className="w-28">Urgency</TableHead>
                <TableHead className="w-30">Sentiment</TableHead>
                <TableHead className="w-28 text-right">Latency</TableHead>
                <TableHead className="w-28">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.map((run) => (
                <TableRow
                  key={run.id}
                  onClick={() => inspect(run)}
                  data-state={open && selected?.id === run.id ? "selected" : undefined}
                  className="cursor-pointer [&_td]:h-11 [&_td]:px-4 [&_td]:py-0 [&_td]:text-[13px]"
                >
                  <TableCell className="font-mono text-xs! text-muted-foreground">
                    <LocalTime value={run.created_at} />
                  </TableCell>
                  {showPipeline && (
                    <TableCell className="truncate text-muted-foreground">
                      {pipelineName(run)}
                    </TableCell>
                  )}
                  <TableCell>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        inspect(run);
                      }}
                      aria-label={`Inspect run: ${run.intent ?? "failed"}`}
                      className={cn(
                        "block max-w-full cursor-pointer truncate rounded-sm font-medium",
                        !run.intent && "text-muted-foreground",
                      )}
                    >
                      {run.intent ?? "Triage failed"}
                    </button>
                  </TableCell>
                  <TableCell>
                    <UrgencyBadge urgency={run.urgency} />
                  </TableCell>
                  <TableCell>
                    <SentimentBadge sentiment={run.sentiment} />
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs! text-muted-foreground">
                    {formatLatency(run)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={run.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      <RunInspector run={selected} open={open} onOpenChange={setOpen} />
    </div>
  );
}

function RunItem({
  run,
  showPipeline,
  onInspect,
}: {
  run: PipelineRunWithPipeline;
  showPipeline: boolean;
  onInspect: (run: PipelineRunWithPipeline) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onInspect(run)}
        className="focus-ring-inset flex w-full items-start justify-between gap-3 px-4 py-3 text-left hover:bg-muted"
      >
        <span className="min-w-0 space-y-1">
          <span className="block truncate text-sm font-medium">
            {run.intent ?? "Triage failed"}
          </span>
          {showPipeline && (
            <span className="block truncate text-[13px] text-muted-foreground">
              {pipelineName(run)}
            </span>
          )}
          <LocalTime value={run.created_at} className="block font-mono text-xs text-subtle" />
        </span>
        <span className="flex shrink-0 flex-col items-end gap-2">
          {/* A failed run has no urgency, so its status takes that place. */}
          {run.status === "failed" ? (
            <StatusBadge status="failed" />
          ) : (
            <UrgencyBadge urgency={run.urgency} />
          )}
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {formatLatency(run)}
          </span>
        </span>
      </button>
    </li>
  );
}

function pipelineName(run: PipelineRunWithPipeline): string {
  return run.pipelines?.name ?? "Deleted pipeline";
}

function formatLatency(run: PipelineRunWithPipeline): string {
  return run.latency_ms === null ? "None" : `${run.latency_ms.toLocaleString("en-US")} ms`;
}
