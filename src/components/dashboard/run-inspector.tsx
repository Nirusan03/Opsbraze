"use client";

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

/** Slide-over with everything recorded about one run. */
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
      <SheetContent className="gap-0 overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {run && <RunDetails run={run} />}
      </SheetContent>
    </Sheet>
  );
}

function RunDetails({ run }: { run: PipelineRunWithPipeline }) {
  const output = run.ai_output;
  return (
    <>
      <SheetHeader className="border-b p-5 pr-14">
        <SheetTitle className="text-xl font-semibold tracking-tight">
          {run.intent ?? "Triage failed"}
        </SheetTitle>
        <SheetDescription className="mt-1">
          {run.pipelines?.name ?? "Deleted pipeline"}, <LocalTime value={run.created_at} />
        </SheetDescription>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={run.status} />
          <span className="ml-1 text-xs text-muted-foreground">Webhook</span>
          <WebhookBadge status={run.webhook_status} />
        </div>
      </SheetHeader>

      <div className="space-y-6 p-5">
        {run.error_message && (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-200">
            {run.error_message}
          </p>
        )}

        {output && (
          <>
            <Section title="Summary">
              <p className="mb-3 text-sm leading-relaxed">{output.summary}</p>
              <TriageBadges result={output} latencyMs={run.latency_ms} />
            </Section>
            <Section title="Extracted entities">
              <EntityGrid entities={output.extracted_entities} />
            </Section>
            <Section title="Recommended action">
              <p className="text-sm leading-relaxed">{output.recommended_action}</p>
            </Section>
          </>
        )}
        {run.draft_reply && <DraftReply text={run.draft_reply} />}

        <Tabs defaultValue="input">
          <TabsList>
            <TabsTrigger value="input" className="px-3">Input JSON</TabsTrigger>
            <TabsTrigger value="output" className="px-3">Output JSON</TabsTrigger>
          </TabsList>
          <TabsContent value="input">
            <JsonView value={run.input_payload} className="max-h-96" />
          </TabsContent>
          <TabsContent value="output">
            <JsonView value={output} className="max-h-96" />
          </TabsContent>
        </Tabs>

        <p className="font-mono text-xs text-zinc-500">{run.id}</p>
      </div>
    </>
  );
}
