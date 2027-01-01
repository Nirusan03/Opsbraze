import { FlaskConicalIcon, WorkflowIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CopyField } from "@/components/dashboard/copy-field";
import { CreatePipelineDialog } from "@/components/dashboard/create-pipeline-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  DeletePipelineDialog,
  EditPipelineDialog,
  PipelineActiveSwitch,
} from "@/components/dashboard/pipeline-controls";
import { Button } from "@/components/ui/button";
import { getPipelines } from "@/lib/data";
import { getIngestUrl } from "@/lib/env";

export const metadata: Metadata = { title: "Pipelines" };

export default async function PipelinesPage() {
  const pipelines = await getPipelines();

  return (
    <>
      <PageHeader
        title="Pipelines"
        description="Each pipeline has its own webhook URL, API key and triage rules."
      >
        <CreatePipelineDialog />
      </PageHeader>

      {pipelines.length === 0 ? (
        <EmptyState title="No pipelines yet" icon={WorkflowIcon}>
          Create one from a preset to get a live webhook URL and API key.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {pipelines.map((pipeline) => (
            <li key={pipeline.id} className="flex min-w-0 flex-col rounded-xl border bg-card shadow-surface">
              <div className="flex items-start justify-between gap-4 px-4 pt-5 sm:px-6 sm:pt-6">
                <div className="min-w-0">
                  <h2 className="font-semibold tracking-[-0.01em] wrap-break-word">
                    <Link
                      href={`/dashboard/pipelines/${pipeline.id}`}
                      className="relative touch-target rounded-sm underline-offset-4 hover:underline"
                    >
                      {pipeline.name}
                    </Link>
                  </h2>
                  {pipeline.description && (
                    <p className="mt-0.5 text-[13px]/5 text-muted-foreground">{pipeline.description}</p>
                  )}
                </div>
                <PipelineActiveSwitch pipeline={pipeline} />
              </div>

              <div className="space-y-4 px-4 py-5 sm:px-6">
                <CopyField label="Webhook URL" value={getIngestUrl(pipeline.id)} />
                <CopyField label="x-opsbraze-key" value={pipeline.api_key} secret />
              </div>

              <div className="mt-auto flex items-center gap-1 border-t px-4 py-3 sm:px-6">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/dashboard/pipelines/${pipeline.id}`}>
                    <FlaskConicalIcon />
                    Open Simulator
                  </Link>
                </Button>
                <EditPipelineDialog pipeline={pipeline} variant="ghost" />
                <div className="-mr-2 ml-auto">
                  <DeletePipelineDialog pipeline={pipeline} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
