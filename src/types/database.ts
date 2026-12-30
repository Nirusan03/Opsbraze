import type { Sentiment, TriageResult, Urgency } from "@/types/triage";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type PipelineType = "lead_triage" | "support_triage" | "custom";
export type RunStatus = "success" | "failed";

type PipelineRow = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  type: PipelineType | null;
  system_prompt: string;
  destination_webhook_url: string | null;
  api_key: string;
  is_active: boolean;
  created_at: string;
};

type PipelineRunRow = {
  id: string;
  pipeline_id: string;
  user_id: string;
  input_payload: Json;
  ai_output: TriageResult | null;
  intent: string | null;
  urgency: Urgency | null;
  sentiment: Sentiment | null;
  draft_reply: string | null;
  webhook_status: number | null;
  latency_ms: number | null;
  status: RunStatus;
  error_message: string | null;
  created_at: string;
};

/** Every column is optional on insert except the ones listed in `Required`. */
type InsertOf<Row, RequiredKeys extends keyof Row> = Partial<Row> &
  Pick<Row, RequiredKeys>;

/** Mirrors supabase/migrations/001_initial_schema.sql. */
export type Database = {
  public: {
    Tables: {
      pipelines: {
        Row: PipelineRow;
        Insert: InsertOf<PipelineRow, "user_id" | "name" | "system_prompt">;
        Update: Partial<PipelineRow>;
        Relationships: [];
      };
      pipeline_runs: {
        Row: PipelineRunRow;
        Insert: InsertOf<
          PipelineRunRow,
          "pipeline_id" | "user_id" | "input_payload" | "status"
        >;
        Update: Partial<PipelineRunRow>;
        Relationships: [
          {
            foreignKeyName: "pipeline_runs_pipeline_id_fkey";
            columns: ["pipeline_id"];
            isOneToOne: false;
            referencedRelation: "pipelines";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: {
      dashboard_stats: {
        Args: never;
        Returns: {
          total_runs: number;
          runs_this_month: number;
          avg_latency_ms: number | null;
          urgent_runs: number;
          webhooks_sent: number;
          webhooks_delivered: number;
        }[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type Pipeline = PipelineRow;
export type PipelineRun = PipelineRunRow;
export type PipelineRunWithPipeline = PipelineRun & {
  pipelines: { name: string } | null;
};
export type DashboardStats =
  Database["public"]["Functions"]["dashboard_stats"]["Returns"][number];
