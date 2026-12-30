import { CopyButton } from "@/components/copy-button";
import { SentimentBadge, ToneBadge, UrgencyBadge } from "@/components/triage/badges";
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
  children,
}: {
  result: TriageResult;
  latencyMs: number | null;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <UrgencyBadge urgency={result.urgency} />
      <SentimentBadge sentiment={result.sentiment} />
      {latencyMs !== null && (
        <ToneBadge tone="zinc" className="tabular-nums">
          {latencyMs.toLocaleString("en-US")} ms
        </ToneBadge>
      )}
      <ToneBadge tone="zinc" className="tabular-nums">
        {Math.round(result.confidence * 100)}% confident
      </ToneBadge>
      {children}
      {result.metadata._mock && (
        <ToneBadge tone="zinc" title="No OpenAI key is configured, so keyword rules produced this result.">
          Mock engine
        </ToneBadge>
      )}
    </div>
  );
}

export function EntityGrid({ entities }: { entities: ExtractedEntities }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border">
      {ENTITY_LABELS.map(([key, label]) => (
        <div
          key={key}
          className="bg-card px-3 py-2 last:col-span-2"
        >
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 text-sm break-words">
            {entities[key] ?? <span className="text-zinc-500">Not stated</span>}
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
      <div className="mb-1.5 flex min-h-7 items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-zinc-300">{title}</h3>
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
        <CopyButton value={text} label="Reply" variant="outline">
          Copy Reply
        </CopyButton>
      }
    >
      <p className="rounded-lg border bg-background p-3 text-sm leading-relaxed whitespace-pre-wrap">
        {text}
      </p>
    </Section>
  );
}

/** Intent, summary, entities, action and reply. Shared by sandbox, simulator and inspector. */
export function TriageResultView({
  result,
  latencyMs,
  badges,
}: {
  result: TriageResult;
  latencyMs: number | null;
  badges?: React.ReactNode;
}) {
  return (
    <div className="settle space-y-5">
      <div>
        <h3 className="text-xl font-semibold tracking-tight">{result.intent}</h3>
        <div className="mt-2.5">
          <TriageBadges result={result} latencyMs={latencyMs}>
            {badges}
          </TriageBadges>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300">{result.summary}</p>
      </div>
      <Section title="Extracted entities">
        <EntityGrid entities={result.extracted_entities} />
      </Section>
      <Section title="Recommended action">
        <p className="text-sm leading-relaxed">{result.recommended_action}</p>
      </Section>
      <DraftReply text={result.draft_reply} />
    </div>
  );
}
