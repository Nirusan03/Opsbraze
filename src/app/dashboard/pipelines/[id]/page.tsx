import { ActivityIcon, ArrowLeftIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CopyField } from "@/components/dashboard/copy-field";
import { CurlSnippet } from "@/components/dashboard/curl-snippet";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  DeletePipelineDialog,
  EditPipelineDialog,
  PipelineActiveSwitch,
} from "@/components/dashboard/pipeline-controls";
import { RunsTable } from "@/components/dashboard/runs-table";
import { Simulator } from "@/components/dashboard/simulator";
import { getPipeline, getRuns } from "@/lib/data";
import { getIngestUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Pipeline" };

export default async function PipelinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pipeline = await getPipeline(id);
  if (!pipeline) notFound();

  const { runs } = await getRuns({ pipelineId: pipeline.id, perPage: 10 });
  const ingestUrl = getIngestUrl(pipeline.id);

  return (
    <>
      <Link
        href="/dashboard/pipelines"
        className="relative mb-4 inline-flex touch-target items-center gap-2 rounded-sm text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-4" />
        Pipelines
      </Link>
      <PageHeader title={pipeline.name} description={pipeline.description}>
        <PipelineActiveSwitch pipeline={pipeline} />
        <EditPipelineDialog pipeline={pipeline} />
        <DeletePipelineDialog pipeline={pipeline} redirectTo="/dashboard/pipelines" />
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 rounded-xl border bg-card p-4 shadow-surface sm:p-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <CopyField label="Webhook URL" value={ingestUrl} />
          <CopyField label="x-opsbraze-key" value={pipeline.api_key} secret />
        </div>
        <CurlSnippet url={ingestUrl} apiKey={pipeline.api_key} />
      </div>

      <h2 className="mt-10 font-semibold tracking-[-0.01em]">Live simulator</h2>
      <p className="mt-1 mb-4 text-sm/[22px] text-muted-foreground">
        {pipeline.is_active
          ? `Sends a real request to this pipeline, logs the run${pipeline.destination_webhook_url ? " and calls your destination webhook" : ""}.`
          : "This pipeline is paused, so it rejects requests. Resume it to run the simulator."}
      </p>
      <Simulator
        pipelineId={pipeline.id}
        apiKey={pipeline.api_key}
        destination={getHost(pipeline.destination_webhook_url)}
      />

      <h2 className="mt-10 mb-4 font-semibold tracking-[-0.01em]">Recent runs</h2>
      {runs.length > 0 ? (
        <RunsTable runs={runs} showPipeline={false} />
      ) : (
        <EmptyState title="No runs yet" icon={ActivityIcon}>
          Press Run Live Triage above, or send a request with the cURL command.
        </EmptyState>
      )}
    </>
  );
}

/** Only the host is shown: the rest of a Slack or Discord URL is a secret. */
function getHost(url: string | null): string | null {
  return url && URL.canParse(url) ? new URL(url).host : null;
}
