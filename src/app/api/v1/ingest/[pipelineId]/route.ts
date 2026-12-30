import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

import { NextResponse, type NextRequest } from "next/server";

import { runTriage, TriageError } from "@/lib/ai/triage";
import { BodyError, readJsonBody } from "@/lib/json-body";
import { createAdminClient } from "@/lib/supabase/admin";
import { dispatchWebhook } from "@/lib/webhooks/dispatch";
import type { Database } from "@/types/database";
import type { IngestResponse } from "@/types/triage";

// AI call (25 s, one retry) plus the 5 s webhook dispatch.
export const maxDuration = 60;

const MAX_BODY_BYTES = 100 * 1024;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type RunInsert = Database["public"]["Tables"]["pipeline_runs"]["Insert"];

function errorResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

/** Compares in constant time. Hashing first makes both sides the same length. */
function keysMatch(provided: string, expected: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pipelineId: string }> },
) {
  const { pipelineId } = await params;

  const providedKey = request.headers.get("x-opsbraze-key");
  if (!providedKey) return errorResponse(401, "Missing x-opsbraze-key header.");
  if (!UUID.test(pipelineId)) return errorResponse(404, "Pipeline not found.");

  const supabase = createAdminClient();
  if (!supabase) {
    console.error("[ingest] NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set");
    return errorResponse(503, "The ingest API is not configured.");
  }

  const { data: pipeline, error: lookupError } = await supabase
    .from("pipelines")
    .select("id, user_id, name, system_prompt, destination_webhook_url, api_key, is_active")
    .eq("id", pipelineId)
    .maybeSingle();
  if (lookupError) {
    console.error("[ingest] pipeline lookup failed", lookupError);
    return errorResponse(503, "Could not load the pipeline. Try again shortly.");
  }
  if (!pipeline) return errorResponse(404, "Pipeline not found.");
  if (!keysMatch(providedKey, pipeline.api_key)) return errorResponse(401, "Invalid API key.");
  if (!pipeline.is_active) return errorResponse(404, "This pipeline is paused.");

  let payload;
  try {
    payload = await readJsonBody(request, MAX_BODY_BYTES);
  } catch (error) {
    if (error instanceof BodyError) return errorResponse(error.status, error.message);
    throw error;
  }

  const runId = randomUUID();

  /** Never fails the request: the triage result matters more than its log entry. */
  const logRun = async (fields: Pick<RunInsert, "status"> & Partial<RunInsert>) => {
    const { error } = await supabase.from("pipeline_runs").insert({
      ...fields,
      id: runId,
      pipeline_id: pipeline.id,
      user_id: pipeline.user_id,
      input_payload: payload,
    });
    if (error) console.error("[ingest] could not log run", runId, error);
    return error ? null : runId;
  };

  try {
    const { result, latency_ms } = await runTriage(payload, pipeline.system_prompt);

    const delivery = pipeline.destination_webhook_url
      ? await dispatchWebhook(pipeline.destination_webhook_url, {
          runId,
          pipelineId: pipeline.id,
          pipelineName: pipeline.name,
          latencyMs: latency_ms,
          result,
        })
      : null;

    const loggedId = await logRun({
      ai_output: result,
      intent: result.intent,
      urgency: result.urgency,
      sentiment: result.sentiment,
      draft_reply: result.draft_reply,
      webhook_status: delivery?.status ?? null,
      error_message: delivery?.error ?? null,
      latency_ms,
      status: "success",
    });

    return NextResponse.json({
      run_id: loggedId,
      status: "success",
      latency_ms,
      webhook_status: delivery?.status ?? null,
      result,
      ...(delivery?.error && { error: delivery.error }),
    } satisfies IngestResponse);
  } catch (error) {
    if (!(error instanceof TriageError)) throw error;
    console.error("[ingest] triage failed", runId, error);

    const loggedId = await logRun({
      status: "failed",
      latency_ms: error.latencyMs,
      error_message: error.message,
    });
    return NextResponse.json(
      {
        run_id: loggedId,
        status: "failed",
        latency_ms: error.latencyMs,
        webhook_status: null,
        result: null,
        error: error.message,
      } satisfies IngestResponse,
      { status: 502 },
    );
  }
}
