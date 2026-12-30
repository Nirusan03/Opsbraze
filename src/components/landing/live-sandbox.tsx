"use client";

import { TriageWorkbench } from "@/components/triage/workbench";
import { DEMO_PRESETS } from "@/lib/ai/presets";
import { postJson } from "@/lib/api-client";
import type { DemoTriageResponse } from "@/types/triage";

/** Public sandbox. Nothing is stored and no account is needed. */
export function LiveSandbox() {
  return (
    <TriageWorkbench
      samples={DEMO_PRESETS}
      runLabel="Run Opsbraze Triage"
      onRun={async (payload, preset) => {
        const response = await postJson<DemoTriageResponse>("/api/demo/triage", {
          preset,
          payload,
        });
        return { result: response.result, latencyMs: response.latency_ms, raw: response };
      }}
    />
  );
}
