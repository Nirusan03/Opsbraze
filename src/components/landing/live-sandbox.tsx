"use client";

import { TriageWorkbench } from "@/components/triage/workbench";
import { DEMO_PRESETS } from "@/lib/ai/presets";
import { postJson } from "@/lib/api-client";
import type { DemoTriageResponse, TriageResult } from "@/types/triage";

const ENDPOINT = "/api/demo/triage";

/** Public sandbox. Nothing is stored and no account is needed. */
export function LiveSandbox({ sampleResults }: { sampleResults: Record<string, TriageResult> }) {
  return (
    <TriageWorkbench
      samples={DEMO_PRESETS}
      defaultSampleId="production_bug"
      sampleResults={sampleResults}
      endpoint={ENDPOINT}
      runLabel="Run Opsbraze Triage"
      onRun={async (payload, preset) => {
        const response = await postJson<DemoTriageResponse>(ENDPOINT, { preset, payload });
        return { result: response.result, latencyMs: response.latency_ms, raw: response };
      }}
    />
  );
}
