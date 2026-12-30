import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  DashboardStats,
  Pipeline,
  PipelineRunWithPipeline,
  RunStatus,
} from "@/types/database";
import type { Urgency } from "@/types/triage";

export const RUNS_PER_PAGE = 25;

const EMPTY_STATS: DashboardStats = {
  total_runs: 0,
  runs_this_month: 0,
  avg_latency_ms: null,
  urgent_runs: 0,
  webhooks_sent: 0,
  webhooks_delivered: 0,
};

// Every query runs as the signed-in user, so RLS limits it to their own rows.

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard_stats");
  if (error) throw new Error("Could not load dashboard stats", { cause: error });
  return data[0] ?? EMPTY_STATS;
}

export async function getPipelines(): Promise<Pipeline[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipelines")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load pipelines", { cause: error });
  return data;
}

export async function getPipeline(id: string): Promise<Pipeline | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipelines")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  // 22P02: the id in the URL is not a UUID.
  if (error && error.code !== "22P02") {
    throw new Error("Could not load the pipeline", { cause: error });
  }
  return data;
}

export type RunFilters = {
  pipelineId?: string;
  urgency?: Urgency;
  status?: RunStatus;
  search?: string;
  page?: number;
  perPage?: number;
};

export async function getRuns({
  pipelineId,
  urgency,
  status,
  search,
  page = 1,
  perPage = RUNS_PER_PAGE,
}: RunFilters = {}): Promise<{ runs: PipelineRunWithPipeline[]; total: number }> {
  const supabase = await createClient();
  let query = supabase
    .from("pipeline_runs")
    .select("*, pipelines(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  if (pipelineId) query = query.eq("pipeline_id", pipelineId);
  if (urgency) query = query.eq("urgency", urgency);
  if (status) query = query.eq("status", status);
  if (search) {
    const pattern = toLikePattern(search);
    const { data: matches, error } = await supabase
      .from("pipelines")
      .select("id")
      .ilike("name", `%${escapeLike(search)}%`);
    if (error) throw new Error("Could not search runs", { cause: error });

    const conditions = [
      `intent.ilike.${pattern}`,
      `draft_reply.ilike.${pattern}`,
      `error_message.ilike.${pattern}`,
      `ai_output->>summary.ilike.${pattern}`,
      ...["name", "email", "company"].map(
        (field) => `ai_output->extracted_entities->>${field}.ilike.${pattern}`,
      ),
    ];
    if (matches.length > 0) {
      conditions.push(`pipeline_id.in.(${matches.map((p) => p.id).join(",")})`);
    }
    query = query.or(conditions.join(","));
  }

  const { data, count, error } = await query;
  // PGRST103: the requested page is past the last row.
  if (error && error.code !== "PGRST103") {
    throw new Error("Could not load runs", { cause: error });
  }
  return { runs: data ?? [], total: count ?? 0 };
}

/** Treats the user's % and _ as literal characters. */
function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

/** Quotes a value for PostgREST's `or` syntax, where commas and parentheses are special. */
function toLikePattern(search: string): string {
  const pattern = `%${escapeLike(search)}%`;
  return `"${pattern.replace(/[\\"]/g, "\\$&")}"`;
}
