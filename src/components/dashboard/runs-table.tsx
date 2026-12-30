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
import type { PipelineRunWithPipeline } from "@/types/database";

/** Runs with a slide-over inspector. Clicking anywhere on a row opens it. */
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
    <>
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent [&_th]:px-3 [&_th]:text-xs [&_th]:text-muted-foreground">
              <TableHead>Time</TableHead>
              {showPipeline && <TableHead>Pipeline</TableHead>}
              <TableHead>Intent</TableHead>
              <TableHead>Urgency</TableHead>
              <TableHead>Sentiment</TableHead>
              <TableHead className="text-right">Latency</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.map((run) => (
              <TableRow
                key={run.id}
                onClick={() => inspect(run)}
                className="cursor-pointer [&_td]:px-3 [&_td]:py-2.5"
              >
                <TableCell className="text-muted-foreground tabular-nums">
                  <LocalTime value={run.created_at} />
                </TableCell>
                {showPipeline && (
                  <TableCell className="max-w-48 truncate">
                    {run.pipelines?.name ?? "Deleted pipeline"}
                  </TableCell>
                )}
                <TableCell className="max-w-64">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      inspect(run);
                    }}
                    aria-label={`Inspect run: ${run.intent ?? "failed"}`}
                    className="block max-w-full truncate rounded-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <TableCell className="text-right text-muted-foreground tabular-nums">
                  {run.latency_ms === null ? "None" : `${run.latency_ms.toLocaleString("en-US")} ms`}
                </TableCell>
                <TableCell>
                  <StatusBadge status={run.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <RunInspector run={selected} open={open} onOpenChange={setOpen} />
    </>
  );
}
