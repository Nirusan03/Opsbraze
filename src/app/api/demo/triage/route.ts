import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { DEMO_PRESET_IDS, getDemoPrompt } from "@/lib/ai/presets";
import { runTriage, TriageError } from "@/lib/ai/triage";
import { BodyError, readJsonBody } from "@/lib/json-body";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import type { DemoTriageResponse } from "@/types/triage";

export const maxDuration = 60;

// Small on purpose: this endpoint is public and every call can cost tokens.
const MAX_BODY_BYTES = 8 * 1024;

const checkRateLimit = createRateLimiter({ limit: 5, windowMs: 60_000 });

const demoRequestSchema = z.object({
  preset: z.enum(DEMO_PRESET_IDS).optional(),
  payload: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]),
});

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(getClientIp(request.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Demo limit reached. Try again in ${limit.retryAfterSeconds} seconds.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await readJsonBody(request, MAX_BODY_BYTES);
  } catch (error) {
    if (!(error instanceof BodyError)) throw error;
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  const parsed = demoRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Send a JSON object with a `payload` object and an optional `preset`." },
      { status: 400 },
    );
  }

  try {
    const { preset, payload } = parsed.data;
    const response: DemoTriageResponse = await runTriage(payload, getDemoPrompt(preset));
    return NextResponse.json(response);
  } catch (error) {
    if (!(error instanceof TriageError)) throw error;
    console.error("[demo] triage failed", error);
    return NextResponse.json({ error: error.message }, { status: 502 });
  }
}
