import { CopyButton } from "@/components/copy-button";
import { MetricBadge, SentimentBadge, UrgencyBadge } from "@/components/triage/badges";
import { cn } from "@/lib/utils";
import type { ExtractedEntities, TriageResult } from "@/types/triage";

const ENTITY_LABELS: [keyof ExtractedEntities, string][] = [
  ["name", "Name"],
  ["email", "Email"],
  ["company", "Company"],
  ["budget_or_plan", "Budget or plan"],
  ["key_issue", "Key issue"],
];

export function TriageBadges({
  result,
  latencyMs,
}: {
  result: TriageResult;
  latencyMs: number | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <UrgencyBadge urgency={result.urgency} />
      <SentimentBadge sentiment={result.sentiment} />
      {latencyMs !== null && <MetricBadge>{latencyMs.toLocaleString("en-US")} ms</MetricBadge>}
      <MetricBadge>{Math.round(result.confidence * 100)}% confident</MetricBadge>
      {result.metadata._mock && (
        <MetricBadge title="No OpenAI key is configured, so keyword rules produced this result.">
          Mock engine
        </MetricBadge>
      )}
    </div>
  );
}

/** Aligned label and value cells. Best where there is room to scan a column. */
export function EntityGrid({ entities }: { entities: ExtractedEntities }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border">
      {ENTITY_LABELS.map(([key, label]) => (
        <div key={key} className="min-w-0 bg-card px-4 py-3 last:col-span-2">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 text-sm wrap-anywhere">
            {entities[key] ?? <span className="text-subtle">Not stated</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Compact version for the workbench, where the draft reply should stay in view. */
export function EntityPills({ entities }: { entities: ExtractedEntities }) {
  return (
    <dl className="flex flex-wrap gap-2">
      {ENTITY_LABELS.map(([key, label]) => (
        <div
          key={key}
          className={cn(
            "inline-flex max-w-full overflow-hidden rounded-md border text-[13px]/5",
            !entities[key] && "border-dashed",
          )}
        >
          <dt className="shrink-0 border-r bg-muted px-2.5 py-1 text-muted-foreground">{label}</dt>
          <dd className="min-w-0 px-2.5 py-1 wrap-anywhere">
            {entities[key] ?? <span className="text-subtle">Not stated</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[13px]/5 font-medium text-muted-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DraftReply({ text }: { text: string }) {
  return (
    <Section
      title="Draft reply"
      action={
        <CopyButton value={text} label="Draft reply" variant="outline">
          Copy Draft Reply
        </CopyButton>
      }
    >
      <p className="rounded-lg border bg-background p-4 text-sm/[22px] whitespace-pre-wrap">
        {text}
      </p>
    </Section>
  );
}

/** Intent, summary, entities, action and reply. Shared by the sandbox and simulator. */
export function TriageResultView({
  result,
  latencyMs,
}: {
  result: TriageResult;
  latencyMs: number | null;
}) {
  return (
    <div className="settle space-y-6">
      <div>
        <h3 className="text-xl font-semibold tracking-[-0.02em]">{result.intent}</h3>
        <div className="mt-3">
          <TriageBadges result={result} latencyMs={latencyMs} />
        </div>
        <p className="mt-3 text-sm/[22px] text-muted-foreground">{result.summary}</p>
      </div>
      <Section title="Extracted entities">
        <EntityPills entities={result.extracted_entities} />
      </Section>
      <Section title="Recommended action">
        <p className="text-sm/[22px]">{result.recommended_action}</p>
      </Section>
      <DraftReply text={result.draft_reply} />
    </div>
  );
}
