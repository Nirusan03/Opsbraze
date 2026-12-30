"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { findDestinationUrlProblem } from "@/lib/webhooks/url-guard";

export type PipelineInput = {
  type: string;
  name: string;
  description: string;
  system_prompt: string;
  destination_webhook_url: string;
};

export type PipelineField = keyof PipelineInput;

export type ActionResult =
  | { ok: true; id: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<PipelineField, string>> };

const emptyToNull = (value: string) => value || null;

const pipelineSchema = z.object({
  type: z.enum(["lead_triage", "support_triage", "custom"]),
  name: z.string().trim().min(1, "Give the pipeline a name.").max(80, "Use 80 characters or fewer."),
  description: z.string().trim().max(200, "Use 200 characters or fewer.").transform(emptyToNull),
  system_prompt: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters so the AI knows how to triage.")
    .max(8000, "Use 8,000 characters or fewer."),
  destination_webhook_url: z
    .string()
    .trim()
    .max(2000, "This URL is too long.")
    .superRefine((value, ctx) => {
      const problem = value ? findDestinationUrlProblem(value) : null;
      if (problem) ctx.addIssue({ code: "custom", message: problem });
    })
    .transform(emptyToNull),
});

const idSchema = z.uuid();

function invalid(error: z.ZodError<z.output<typeof pipelineSchema>>): ActionResult {
  const { fieldErrors } = z.flattenError(error);
  return {
    ok: false,
    error: "Check the highlighted fields.",
    fieldErrors: Object.fromEntries(
      Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
    ),
  };
}

function failed(action: string, cause: unknown): ActionResult {
  console.error(`[pipelines] could not ${action}`, cause);
  return { ok: false, error: `Could not ${action}. Try again.` };
}

const NOT_FOUND: ActionResult = { ok: false, error: "This pipeline no longer exists." };

export async function createPipeline(input: PipelineInput): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = pipelineSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipelines")
    .insert({ ...parsed.data, user_id: user.id })
    .select("id")
    .single();
  if (error) return failed("create the pipeline", error);

  revalidatePath("/dashboard", "layout");
  return { ok: true, id: data.id };
}

export async function updatePipeline(id: string, input: PipelineInput): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return NOT_FOUND;
  const parsed = pipelineSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipelines")
    .update(parsed.data)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return failed("save the pipeline", error);
  if (!data) return NOT_FOUND;

  revalidatePath("/dashboard", "layout");
  return { ok: true, id };
}

export async function setPipelineActive(id: string, isActive: boolean): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success || typeof isActive !== "boolean") return NOT_FOUND;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipelines")
    .update({ is_active: isActive })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return failed(isActive ? "resume the pipeline" : "pause the pipeline", error);
  if (!data) return NOT_FOUND;

  revalidatePath("/dashboard", "layout");
  return { ok: true, id };
}

export async function deletePipeline(id: string): Promise<ActionResult> {
  await requireUser();
  if (!idSchema.safeParse(id).success) return NOT_FOUND;

  const supabase = await createClient();
  const { error } = await supabase.from("pipelines").delete().eq("id", id);
  if (error) return failed("delete the pipeline", error);

  // No revalidatePath: it would re-render the deleted pipeline's own page as a
  // 404 before the client navigates away. The caller refreshes or redirects.
  return { ok: true, id };
}
