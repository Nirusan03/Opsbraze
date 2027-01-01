import { HashIcon } from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { LogoMark } from "@/components/logo";
import { getIngestUrl } from "@/lib/env";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Connect Webhook",
    body: "Create a pipeline and paste its URL into your form, CRM or help desk. Any JSON shape works, so there is nothing to map.",
    preview: <RequestPane />,
  },
  {
    title: "AI Triage & Extraction",
    body: "Your rules decide what counts as urgent. The result always has the same typed fields, whatever the sender wrote.",
    preview: <ResponsePane />,
  },
  {
    title: "Route & Act",
    body: "The result goes to Slack, Discord or your own API with a drafted reply. Every run is logged so you can check it later.",
    preview: <SlackPane />,
  },
];

/** One request, followed from the terminal to the channel it ends up in. */
export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-16 border-b">
      <div className="plate">
        <h2 className="type-display max-w-[17ch] px-4 pt-20 pb-10 text-3xl sm:px-6 sm:text-[2.5rem] lg:pt-24 lg:pb-12">
          From raw payload to the right person
        </h2>
        <ol className="grid border-t lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="relative flex min-w-0 flex-col border-b last:border-b-0 lg:border-r lg:border-b-0 lg:last:border-r-0"
            >
              <div className="flex flex-col border-b lg:h-[25rem]">{step.preview}</div>
              {index > 0 && <Joint />}
              <div className="px-4 pt-6 pb-8 sm:px-6">
                <h3 className="font-semibold tracking-[-0.01em]">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-2 max-w-[48ch] text-sm/[22px] text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Sits on the line between two steps and points at the next one. */
function Joint() {
  return (
    <span
      aria-hidden
      className="absolute top-0 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-md border border-input bg-muted lg:top-48 lg:left-0"
    >
      <svg viewBox="0 0 16 16" className="size-4 rotate-90 lg:rotate-0" fill="none">
        <path
          d="m6 4 4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

const key = "text-syntax-key";
const string = "text-syntax-string";

function PaneBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-11 shrink-0 items-center justify-between gap-3 border-b bg-muted px-4 font-mono text-xs text-muted-foreground sm:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

const CODE =
  "flex-1 bg-background px-4 py-5 font-mono text-xs/5 wrap-anywhere whitespace-pre-wrap text-syntax-punctuation sm:px-6";

function RequestPane() {
  const url = getIngestUrl("YOUR_PIPELINE_ID");
  const command = [
    `curl -X POST '${url}' \\`,
    `  -H 'x-opsbraze-key: YOUR_API_KEY' \\`,
    `  -H 'Content-Type: application/json' \\`,
    `  -d '{"name":"Marcus Oyelaran","email":"marcus@fieldstack.io","message":"Checkout API returning 500s in production"}'`,
  ].join("\n");

  return (
    <>
      <PaneBar className="pr-2 sm:pr-3">
        <span className="flex items-center gap-4">
          <span aria-hidden className="flex gap-2">
            <span className="size-2.5 rounded-full bg-critical" />
            <span className="size-2.5 rounded-full bg-medium" />
            <span className="size-2.5 rounded-full bg-low" />
          </span>
          zsh
        </span>
        <CopyButton value={command} label="cURL command" />
      </PaneBar>
      <pre className={CODE}>
        <span className="text-primary-hover">$</span>{" "}
        <span className="text-foreground">curl</span> <span className={key}>-X</span>{" "}
        <span className="text-syntax-number">POST</span>{" "}
        <span className="text-foreground">{getIngestUrl("3f8a91c2")}</span> \{"\n  "}
        <span className={key}>-H</span>{" "}
        <span className={string}>{"'x-opsbraze-key: obz_••••••••9f3a'"}</span> \{"\n  "}
        <span className={key}>-H</span>{" "}
        <span className={string}>{"'Content-Type: application/json'"}</span> \{"\n  "}
        <span className={key}>-d</span>{" "}
        <span className={string}>
          {`'{
    "name": "Marcus Oyelaran",
    "email": "marcus@fieldstack.io",
    "message": "Checkout API returning
      500s in production"
  }'`}
        </span>
      </pre>
    </>
  );
}

const RESPONSE: [string, string, string][] = [
  ["intent", '"Critical Outage"', string],
  ["urgency", '"critical"', "text-critical"],
  ["sentiment", '"negative"', "text-critical"],
  ["confidence", "0.94", "text-syntax-number"],
  ["extracted_entities", '{ "company": "Fieldstack", … }', string],
  ["recommended_action", '"Page the on-call engineer…"', string],
  ["draft_reply", '"Hi Marcus, thank you for flagging this…"', string],
];

function ResponsePane() {
  return (
    <>
      <PaneBar>
        <span className="text-low">200 OK</span>
        <span className="tabular-nums">842 ms</span>
      </PaneBar>
      <pre className={CODE}>
        {"{\n  "}
        <span className={key}>{'"status"'}</span>: <span className="text-low">{'"success"'}</span>
        {",\n  "}
        <span className={key}>{'"webhook_status"'}</span>:{" "}
        <span className="text-syntax-number">200</span>
        {",\n  "}
        <span className={key}>{'"result"'}</span>
        {": {\n"}
        {RESPONSE.map(([name, value, color], index) => (
          <span key={name} className="block pl-[6ch] -indent-[2ch]">
            <span className={key}>{`"${name}"`}</span>: <span className={color}>{value}</span>
            {index < RESPONSE.length - 1 && ","}
          </span>
        ))}
        {"  }\n}"}
      </pre>
    </>
  );
}

/** The same lines the webhook dispatcher posts to Slack. */
function SlackPane() {
  return (
    <>
      <PaneBar className="justify-start gap-1 border-slack-line bg-slack font-sans text-sm font-medium text-slack-text">
        <HashIcon aria-hidden className="size-3.5 text-slack-muted" />
        support-escalations
      </PaneBar>
      <div className="flex flex-1 gap-3 bg-slack px-4 py-5 text-slack-text sm:px-6">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-slack-line bg-background text-foreground">
          <LogoMark className="h-[18px] w-4" />
        </span>
        <div className="min-w-0 text-sm/[22px]">
          <p className="flex items-center gap-2">
            <span className="font-semibold">Opsbraze</span>
            <span className="rounded-sm bg-slack-line px-1 text-[10px]/4 font-medium text-slack-muted">
              APP
            </span>
            <span className="text-xs text-slack-muted tabular-nums">2:32 PM</span>
          </p>
          <div className="mt-1 space-y-2 wrap-anywhere">
            <p>[CRITICAL] Critical Outage (Customer Support Ticket Triage)</p>
            <p>From: Marcus Oyelaran, Fieldstack, marcus@fieldstack.io</p>
            <p>
              Marcus Oyelaran at Fieldstack reports a production failure that is affecting their
              business right now.
            </p>
            <p>
              Next step: Page the on-call engineer, open an incident, and notify the account owner.
              Reply within 15 minutes.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
