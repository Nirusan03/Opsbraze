import { FlaskConicalIcon } from "lucide-react";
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
        <EmptyState title="No pipelines yet">
          Create one from a preset to get a live webhook URL and API key.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {pipelines.map((pipeline) => (
            <li key={pipeline.id} className="flex flex-col rounded-xl border bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-medium break-words">
                    <Link
                      href={`/dashboard/pipelines/${pipeline.id}`}
                      className="rounded-sm underline-offset-4 hover:underline"
                    >
                      {pipeline.name}
                    </Link>
                  </h2>
                  {pipeline.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">{pipeline.description}</p>
                  )}
                </div>
                <PipelineActiveSwitch pipeline={pipeline} />
              </div>

              <div className="mt-4 mb-5 space-y-3">
                <CopyField label="Webhook URL" value={getIngestUrl(pipeline.id)} />
                <CopyField label="x-opsbraze-key" value={pipeline.api_key} secret />
              </div>

              <div className="mt-auto flex items-center gap-2 border-t pt-4">
                <Button asChild size="sm">
                  <Link href={`/dashboard/pipelines/${pipeline.id}`}>
                    <FlaskConicalIcon />
                    Open Simulator
                  </Link>
                </Button>
                <EditPipelineDialog pipeline={pipeline} />
                <div className="ml-auto">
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
