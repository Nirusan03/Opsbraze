"use client";

import { CopyButton } from "@/components/copy-button";
import { LocalTime } from "@/components/local-time";
import { StatusBadge, WebhookBadge } from "@/components/triage/badges";
import { JsonView } from "@/components/triage/json-view";
import {
  DraftReply,
  EntityGrid,
  Section,
  TriageBadges,
} from "@/components/triage/triage-result-view";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PipelineRunWithPipeline } from "@/types/database";

/**
 * Slide-over with everything recorded about one run. Ordered for scanning:
 * how urgent, what happened, what to do, then the supporting detail.
 */
export function RunInspector({
  run,
  open,
  onOpenChange,
}: {
  run: PipelineRunWithPipeline | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        // Focus the panel, not its first button, so a long run opens at the top.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
        }}
        className="gap-0 outline-none data-[side=right]:w-full data-[side=right]:border-l-0 data-[side=right]:sm:max-w-xl"
      >
        {run && <RunDetails run={run} />}
      </SheetContent>
    </Sheet>
  );
}

function RunDetails({ run }: { run: PipelineRunWithPipeline }) {
  const output = run.ai_output;
  return (
    <>
      <span
        aria-hidden
        className="seam absolute inset-y-0 left-0 z-10 max-lg:h-full max-lg:w-0.5"
        data-state={run.status === "failed" ? "error" : "done"}
        data-urgency={run.urgency ?? undefined}
      />

      <SheetHeader className="shrink-0 border-b p-5 pr-14 sm:px-6">
        <SheetTitle className="text-xl font-semibold tracking-[-0.02em]">
          {run.intent ?? "Triage failed"}
        </SheetTitle>
        <SheetDescription className="text-[13px]/5">
          {run.pipelines?.name ?? "Deleted pipeline"},{" "}
          <LocalTime value={run.created_at} className="tabular-nums" />
        </SheetDescription>
        {output && (
          <div className="mt-3">
            <TriageBadges result={output} latencyMs={run.latency_ms} />
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <StatusBadge status={run.status} />
          <span className="ml-2">Webhook</span>
          <WebhookBadge status={run.webhook_status} />
        </div>
      </SheetHeader>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:px-6">
        {run.error_message && (
          <p className="rounded-lg border border-critical-line bg-critical-tint p-4 text-sm/[22px]">
            {run.error_message}
          </p>
        )}

        {output && (
          <>
            <Section title="Summary">
              <p className="text-sm/[22px]">{output.summary}</p>
            </Section>
            <Section title="Recommended action">
              <p className="text-sm/[22px]">{output.recommended_action}</p>
            </Section>
            <Section title="Extracted entities">
              <EntityGrid entities={output.extracted_entities} />
            </Section>
          </>
        )}
        {run.draft_reply && <DraftReply text={run.draft_reply} />}

        <Tabs defaultValue="input" className="gap-3">
          <TabsList>
            <TabsTrigger value="input">Input JSON</TabsTrigger>
            <TabsTrigger value="output">Output JSON</TabsTrigger>
          </TabsList>
          <TabsContent value="input">
            <JsonView value={run.input_payload} className="max-h-96" />
          </TabsContent>
          <TabsContent value="output">
            <JsonView value={output} className="max-h-96" />
          </TabsContent>
        </Tabs>

        <p className="flex items-center gap-1 font-mono text-[11px] text-subtle">
          <span className="truncate">Run {run.id}</span>
          <CopyButton value={run.id} label="Run ID" />
        </p>
      </div>
    </>
  );
}
