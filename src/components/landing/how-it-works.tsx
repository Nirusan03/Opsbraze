import { SentimentBadge, UrgencyBadge } from "@/components/triage/badges";

const STEPS = [
  {
    title: "Connect Webhook",
    body: "Create a pipeline and paste its URL into your form, CRM or help desk. Any JSON shape works, so there is nothing to map.",
    artifact: <RequestArtifact />,
  },
  {
    title: "AI Triage & Extraction",
    body: "Your rules decide what counts as urgent. The result always has the same typed fields, whatever the sender wrote.",
    artifact: <FieldsArtifact />,
  },
  {
    title: "Route & Act",
    body: "The result goes to Slack, Discord or your own API with a drafted reply. Every run is logged so you can check it later.",
    artifact: <MessageArtifact />,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <h2 className="type-display max-w-[20ch] text-3xl sm:text-4xl">
          From raw payload to the right person
        </h2>
        <ol className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col">
              <div className="flex h-52 flex-col justify-center rounded-xl border bg-card p-4">
                {step.artifact}
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-1.5 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function RequestArtifact() {
  return (
    <pre className="overflow-hidden font-mono text-xs leading-loose text-zinc-400">
      <span className="text-zinc-100">POST</span> /api/v1/ingest/3f8a91c2…{"\n"}
      x-opsbraze-key: obz_••••••••{"\n\n"}
      {"{ "}
      <span className="text-zinc-100">{'"subject"'}</span>: {'"Checkout is down"'},{"\n"}
      {"  "}
      <span className="text-zinc-100">{'"from"'}</span>: {'"marcus@fieldstack.io"'}
      {" }"}
    </pre>
  );
}

function FieldsArtifact() {
  const rows: [string, React.ReactNode][] = [
    ["Intent", "Critical Outage"],
    ["Urgency", <UrgencyBadge key="urgency" urgency="critical" />],
    ["Sentiment", <SentimentBadge key="sentiment" sentiment="negative" />],
    ["Company", "Fieldstack"],
  ];
  return (
    <dl className="divide-y text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex h-10 items-center justify-between">
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MessageArtifact() {
  return (
    <div className="border-l-2 border-rose-400 pl-3 text-sm leading-relaxed">
      <p className="font-semibold">[CRITICAL] Critical Outage (VIP Support)</p>
      <p className="text-zinc-300">From: Marcus Oyelaran, Fieldstack</p>
      <p className="mt-1 text-muted-foreground">
        Next step: Page the on-call engineer and notify the account owner.
      </p>
    </div>
  );
}
