export const URGENCY_LEVELS = ["low", "medium", "high", "critical"] as const;
export type Urgency = (typeof URGENCY_LEVELS)[number];

export const SENTIMENTS = ["positive", "neutral", "negative"] as const;
export type Sentiment = (typeof SENTIMENTS)[number];

export type ExtractedEntities = {
  name: string | null;
  email: string | null;
  company: string | null;
  budget_or_plan: string | null;
  key_issue: string;
};

export type TriageOutput = {
  intent: string;
  urgency: Urgency;
  sentiment: Sentiment;
  /** 0 to 1 */
  confidence: number;
  extracted_entities: ExtractedEntities;
  summary: string;
  recommended_action: string;
  draft_reply: string;
};

export type TriageMetadata = {
  model: string;
  /** Present when the keyword mock ran because no OpenAI key is configured. */
  _mock?: true;
};

export type TriageResult = TriageOutput & { metadata: TriageMetadata };

/** Response body of POST /api/v1/ingest/[pipelineId] once a run has started. */
export type IngestResponse = {
  run_id: string | null;
  status: "success" | "failed";
  latency_ms: number;
  /** null: no destination configured. 0: called, but no HTTP response. */
  webhook_status: number | null;
  result: TriageResult | null;
  error?: string;
};

/** Response body of POST /api/demo/triage. */
export type DemoTriageResponse = {
  latency_ms: number;
  result: TriageResult;
};
