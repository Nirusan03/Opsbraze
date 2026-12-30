import { ArrowLeftIcon } from "lucide-react";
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
        className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon aria-hidden className="size-4" />
        Pipelines
      </Link>
      <PageHeader title={pipeline.name} description={pipeline.description}>
        <PipelineActiveSwitch pipeline={pipeline} />
        <EditPipelineDialog pipeline={pipeline} />
        <DeletePipelineDialog pipeline={pipeline} redirectTo="/dashboard/pipelines" />
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 rounded-xl border bg-card p-4 sm:p-5 lg:grid-cols-2 lg:gap-6">
        <div className="min-w-0 space-y-3">
          <CopyField label="Webhook URL" value={ingestUrl} />
          <CopyField label="x-opsbraze-key" value={pipeline.api_key} secret />
        </div>
        <CurlSnippet url={ingestUrl} apiKey={pipeline.api_key} />
      </div>

      <h2 className="mt-8 text-base font-medium">Live simulator</h2>
      <p className="mt-1 mb-3 text-sm text-muted-foreground">
        {pipeline.is_active
          ? `Sends a real request to this pipeline, logs the run${pipeline.destination_webhook_url ? " and calls your destination webhook" : ""}.`
          : "This pipeline is paused, so it rejects requests. Resume it to run the simulator."}
      </p>
      <Simulator pipelineId={pipeline.id} apiKey={pipeline.api_key} />

      <h2 className="mt-8 mb-3 text-base font-medium">Recent runs</h2>
      {runs.length > 0 ? (
        <RunsTable runs={runs} showPipeline={false} />
      ) : (
        <EmptyState title="No runs yet">
          Press Run Live Triage above, or send a request with the cURL command.
        </EmptyState>
      )}
    </>
  );
}
