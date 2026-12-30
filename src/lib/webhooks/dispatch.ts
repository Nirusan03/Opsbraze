import http from "node:http";
import https from "node:https";

import {
  findDestinationUrlProblem,
  guardedLookup,
  PRIVATE_DESTINATION_MESSAGE,
} from "@/lib/webhooks/url-guard";
import type { TriageResult } from "@/types/triage";

const TIMEOUT_MS = 5_000;
const DISCORD_HOST = /(?:^|\.)discord(?:app)?\.com$/i;

export type WebhookDelivery = {
  /** HTTP status code, or 0 when there was no HTTP response. */
  status: number;
  error: string | null;
};

type WebhookContext = {
  runId: string;
  pipelineId: string;
  pipelineName: string;
  latencyMs: number;
  result: TriageResult;
};

/** Sends the enriched result to the pipeline's destination. Never throws. */
export async function dispatchWebhook(
  destination: string,
  context: WebhookContext,
): Promise<WebhookDelivery> {
  const problem = findDestinationUrlProblem(destination);
  if (problem) return { status: 0, error: `Webhook not sent. ${problem}` };

  const url = new URL(destination);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const status = await postJson(url, buildBody(url, context), controller.signal);
    return {
      status,
      error:
        status >= 200 && status < 300
          ? null
          : `Webhook destination responded with HTTP ${status}.`,
    };
  } catch (error) {
    return { status: 0, error: describeFailure(error, controller.signal.aborted) };
  } finally {
    clearTimeout(timer);
  }
}

/** POSTs and resolves with the status code. Redirects are not followed. */
function postJson(url: URL, body: string, signal: AbortSignal): Promise<number> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const request = client.request(
      url,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "content-length": Buffer.byteLength(body),
          "user-agent": "Opsbraze-Webhook/1.0",
        },
        lookup: guardedLookup,
        signal,
      },
      (response) => {
        resolve(response.statusCode ?? 0);
        response.destroy();
      },
    );
    request.on("error", reject);
    request.end(body);
  });
}

function buildBody(url: URL, { runId, pipelineId, pipelineName, latencyMs, result }: WebhookContext) {
  const { name, email, company } = result.extracted_entities;
  const sender = [name, company, email].filter(Boolean).join(", ") || "Unknown sender";
  const lines = [
    `[${result.urgency.toUpperCase()}] ${result.intent} (${pipelineName})`,
    `From: ${sender}`,
    result.summary,
    `Next step: ${result.recommended_action}`,
  ].join("\n");

  return JSON.stringify({
    text: escapeSlack(lines),
    // Discord reads `content` (2,000 characters at most) instead of `text`.
    ...(DISCORD_HOST.test(url.hostname) && {
      content: lines.slice(0, 2000),
      allowed_mentions: { parse: [] },
    }),
    opsbraze_result: {
      run_id: runId,
      pipeline_id: pipelineId,
      pipeline_name: pipelineName,
      latency_ms: latencyMs,
      ...result,
    },
  });
}

/** Slack control characters. Escaping also stops senders from triggering <!channel>. */
function escapeSlack(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function describeFailure(error: unknown, timedOut: boolean): string {
  if (timedOut) {
    return `Webhook destination did not respond within ${TIMEOUT_MS / 1000} seconds.`;
  }
  if (error instanceof Error) {
    if (error.message === PRIVATE_DESTINATION_MESSAGE) {
      return `Webhook not sent. ${PRIVATE_DESTINATION_MESSAGE}`;
    }
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOTFOUND") return "Webhook destination hostname was not found.";
    if (code) return `Could not connect to the webhook destination (${code}).`;
  }
  return "Could not connect to the webhook destination.";
}
