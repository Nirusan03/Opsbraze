"use client";

import { useRouter } from "next/navigation";

import { TriageWorkbench } from "@/components/triage/workbench";
import { SIMULATOR_SAMPLES } from "@/lib/ai/presets";
import { postJson } from "@/lib/api-client";
import type { IngestResponse } from "@/types/triage";

/** Sends real requests to the pipeline's ingest endpoint, exactly like a webhook would. */
export function Simulator({
  pipelineId,
  apiKey,
  destination,
}: {
  pipelineId: string;
  apiKey: string;
  /** Host of the destination webhook, or null when none is set. */
  destination: string | null;
}) {
  const router = useRouter();
  const endpoint = `/api/v1/ingest/${pipelineId}`;

  return (
    <TriageWorkbench
      samples={SIMULATOR_SAMPLES}
      endpoint={endpoint}
      destination={destination}
      runLabel="Run Live Triage"
      className="rounded-xl border"
      onRun={async (payload) => {
        try {
          const response = await postJson<IngestResponse>(endpoint, payload, {
            "x-opsbraze-key": apiKey,
          });
          if (!response.result) throw new Error(response.error ?? "The run failed.");
          return {
            result: response.result,
            latencyMs: response.latency_ms,
            raw: response,
            webhook: { status: response.webhook_status, error: response.error ?? null },
          };
        } finally {
          // Failed runs are logged too, so always reload the table below.
          router.refresh();
        }
      }}
    />
  );
}
