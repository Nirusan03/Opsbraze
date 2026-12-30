import type { ExtractedEntities, TriageOutput } from "@/types/triage";

/**
 * Deterministic keyword triage, used when OPENAI_API_KEY is not set so the
 * whole product can be tried locally without API credits.
 */

type Field = { key: string; value: string };

type Rule = {
  test: RegExp;
  build: (e: ExtractedEntities) => Omit<
    TriageOutput,
    "confidence" | "extracted_entities" | "draft_reply"
  > & { reply: string };
};

const FREE_MAIL = /^(gmail|googlemail|yahoo|outlook|hotmail|icloud|proton|protonmail|aol|gmx)\./i;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/;
const MONEY =
  /[$€£]\s?\d[\d,.]*\d?\s?[kKmM]?\b(?:\s?(?:\/|per\s|an?\s)\s?(?:month|mo|year|yr|annum|seat|user))?/;
const NEGATED =
  /\b(?:not|isn't|aren't|no|nothing|never|non)[\s-]+(?:\w+\s+)?(?:urgent|broken|angry|critical|asap|outage|rush)\b/g;

const who = (e: ExtractedEntities) =>
  [e.name, e.company].filter(Boolean).join(" at ") || "The sender";

const RULES: Rule[] = [
  {
    test: /\b(?:seo|backlinks?|guest post|casino|crypto|unsubscribe|buy followers|web traffic|rank your)\b/g,
    build: (e) => ({
      intent: "Spam or Unsolicited Pitch",
      urgency: "low",
      sentiment: "neutral",
      summary: `${who(e)} sent an unsolicited pitch. It contains no customer request.`,
      recommended_action: "Archive it. No reply or CRM record needed.",
      reply: "Thanks for getting in touch. This isn't something we need, so please take us off your list.",
    }),
  },
  {
    test: /\b(?:outage|incident|data loss|50[0-4]s?|crash(?:ed|es|ing)?|(?:is|are|went|been|still|completely) down)\b/g,
    build: (e) => ({
      intent: "Critical Outage",
      urgency: "critical",
      sentiment: "negative",
      summary: `${who(e)} reports a production failure that is affecting their business right now: ${e.key_issue}`,
      recommended_action:
        "Page the on-call engineer, open an incident, and notify the account owner. Reply within 15 minutes.",
      reply:
        "Thank you for flagging this. I understand it is stopping your team from working, so I have passed it straight to our on-call engineers.\n\nCould you send one recent request ID or a timestamp of a failed call? I will update you as soon as we know the cause.",
    }),
  },
  {
    test: /\b(?:urgent(?:ly)?|asap|immediately|broken|angry|furious|unacceptable|critical|cancel(?:l?ing)?|threat(?:en)?|worst)\b/g,
    build: (e) => ({
      intent: "Escalated Support Issue",
      urgency: "critical",
      sentiment: "negative",
      summary: `${who(e)} is frustrated and needs a fast answer: ${e.key_issue}`,
      recommended_action:
        "Assign to senior support now and loop in the account owner. Treat as a churn risk.",
      reply:
        "I'm sorry this has gone on so long. I have escalated your case to a senior engineer, and I will stay on it until it is resolved.\n\nIs there anything that has changed since your last message that we should know about?",
    }),
  },
  {
    test: /\b(?:invoice|refund|charged|billing|overcharged|receipt)\b/g,
    build: (e) => ({
      intent: "Billing Issue",
      urgency: "medium",
      sentiment: "neutral",
      summary: `${who(e)} has a billing question: ${e.key_issue}`,
      recommended_action: "Send to finance operations and check the latest invoice before replying.",
      reply:
        "Thanks for raising this. I'm checking your billing history now.\n\nCould you confirm the invoice number or the date of the charge so I can look at the right one?",
    }),
  },
  {
    test: /\b(?:partner(?:s|ship|ships)?|agency|resell(?:er|ing)?|white-?label|referral|affiliate)\b/g,
    build: (e) => ({
      intent: "Partnership Inquiry",
      urgency: "medium",
      sentiment: "positive",
      summary: `${who(e)} wants to explore a partnership. No deadline was given.`,
      recommended_action: "Send to the partnerships lead and offer an intro call this week.",
      reply:
        "Thanks for reaching out about working together. It sounds like a good fit to explore.\n\nCould you tell me how many clients you have in mind for the first few months? I'll line up a call with our partnerships lead.",
    }),
  },
  {
    test: /\b(?:enterprise|pricing|teams?|seats?|demo|budget|quote|rollout|procurement|sso|contract)\b/g,
    build: (e) => ({
      intent: "Enterprise Sales Inquiry",
      urgency: "high",
      sentiment: "positive",
      summary: `${who(e)} is evaluating a purchase${e.budget_or_plan ? ` with a budget of ${e.budget_or_plan}` : ""} and wants to talk to sales.`,
      recommended_action:
        "Route to an account executive today and create a CRM opportunity. Offer a demo slot this week.",
      reply:
        "Thanks for the detail, it helps a lot. I can walk you through pricing for a team your size, along with security and rollout.\n\nWould a 30-minute call this week work? Send me two times that suit you and I'll confirm one.",
    }),
  },
  {
    test: /\b(?:feature request|suggestion|would be nice|feedback|newsletter|student|how do i|how to)\b/g,
    build: (e) => ({
      intent: "Feedback or How-To Question",
      urgency: "low",
      sentiment: "neutral",
      summary: `${who(e)} sent a low-priority question or suggestion: ${e.key_issue}`,
      recommended_action: "Add to the standard support queue.",
      reply: "Thanks for writing in. I've passed this to the right person, and we'll reply with an answer or a link to the docs.",
    }),
  },
];

const FALLBACK: Rule["build"] = (e) => ({
  intent: "General Inquiry",
  urgency: "medium",
  sentiment: "neutral",
  summary: `${who(e)} sent a general message: ${e.key_issue}`,
  recommended_action: "Add to the shared inbox for a person to review.",
  reply: "Thanks for your message. I've passed it to the right person on our team, and they'll reply shortly.",
});

/** Flattens any JSON value into its scalar fields, in document order. */
function collectFields(value: unknown, key = "", out: Field[] = []): Field[] {
  if (Array.isArray(value)) {
    for (const item of value) collectFields(item, key, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) collectFields(v, k, out);
  } else if (value !== null && value !== undefined && String(value).trim()) {
    out.push({ key: key.toLowerCase(), value: String(value).trim() });
  }
  return out;
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

function extractEntities(fields: Field[], text: string): ExtractedEntities {
  const byKey = (pattern: RegExp) =>
    fields.find((f) => pattern.test(f.key))?.value ?? null;

  const email = text.match(EMAIL)?.[0] ?? null;
  const domain = email?.split("@")[1] ?? "";
  const domainName = domain.split(".")[0] ?? "";

  const firstLast = [byKey(/^first_?name$/), byKey(/^last_?name$/)]
    .filter(Boolean)
    .join(" ");
  const name = byKey(/^(?:full_?name|name|contact_name|customer_name)$/) || firstLast;

  const company =
    byKey(/^(?:company|company_name|organi[sz]ation|account|business)$/) ||
    (domainName && !FREE_MAIL.test(domain)
      ? domainName[0].toUpperCase() + domainName.slice(1)
      : null);

  const subject = byKey(/^(?:subject|title|topic)$/);
  const body = fields.reduce(
    (longest, f) => (f.value.length > longest.length ? f.value : longest),
    "",
  );
  const firstSentence = body.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? body;

  return {
    name: name || null,
    email,
    company,
    budget_or_plan:
      byKey(/^(?:budget|plan|tier|budget_or_plan|contract_value|annual_budget)$/) ||
      text.match(MONEY)?.[0].trim() ||
      null,
    key_issue: truncate(subject || firstSentence || "No message content found", 140),
  };
}

export function mockTriage(payload: unknown): TriageOutput {
  const fields = collectFields(payload);
  const text = fields.map((f) => f.value).join("\n");
  const searchable = text.toLowerCase().replaceAll("’", "'").replace(NEGATED, " ");

  const entities = extractEntities(fields, text);

  let matches = 0;
  let build = FALLBACK;
  for (const rule of RULES) {
    matches = searchable.match(rule.test)?.length ?? 0;
    if (matches > 0) {
      build = rule.build;
      break;
    }
  }

  const { reply, ...classification } = build(entities);
  const greeting = entities.name ? `Hi ${entities.name.split(/\s+/)[0]},` : "Hi there,";

  return {
    ...classification,
    confidence: matches ? Math.min(0.97, 0.75 + matches * 0.05) : 0.55,
    extracted_entities: entities,
    draft_reply: `${greeting}\n\n${reply}`,
  };
}
