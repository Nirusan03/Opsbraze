import type { PipelineType } from "@/types/database";

// Pipeline templates ----------------------------------------------------------

export type PipelinePreset = {
  type: PipelineType;
  label: string;
  hint: string;
  name: string;
  description: string;
  system_prompt: string;
};

const LEAD_PROMPT = `You triage inbound sales leads for a B2B software company.

Qualify each lead on budget, authority, need and timeline:
- critical: a named buyer with budget and a deadline inside two weeks, or an existing customer threatening to leave.
- high: clear buying intent such as pricing, a demo, an enterprise rollout, 50 or more seats, or a stated budget.
- medium: real interest with no budget or timeline yet, partnerships, agencies.
- low: students, job seekers, vendors selling to us, spam.

Routing:
- high and critical leads go to an account executive the same day.
- medium leads go to the SDR queue.
- low leads are archived or get a self-serve link.

Write the reply as a helpful account executive. Mention one specific detail from the message, answer what you can, and end with one clear next step. Never invent prices, discounts or features.`;

const SUPPORT_PROMPT = `You triage customer support tickets for a B2B software company.

Set urgency by business impact, not by tone alone:
- critical: production is down, data loss, a security issue, or a paying customer who cannot work at all.
- high: a major feature is broken with no workaround, or an enterprise customer is at risk of churning.
- medium: a bug with a workaround, billing questions, configuration help.
- low: how-to questions, feature requests, feedback, spam.

Routing:
- critical tickets page the on-call engineer and notify the account owner.
- high tickets go to senior support within the hour.
- billing questions go to finance operations.
- everything else goes to the standard queue.

Write the reply as a calm, senior support engineer. Acknowledge the specific impact, say what happens next, and ask only for details missing from the ticket. Never promise a fix time or a refund.`;

const CUSTOM_PROMPT = `You triage inbound messages for our team.

Describe here:
- what kinds of messages arrive and what each one should be called
- what makes a message low, medium, high or critical
- who should handle each kind
- the tone replies should use`;

export const PIPELINE_PRESETS: readonly PipelinePreset[] = [
  {
    type: "lead_triage",
    label: "Inbound Sales Lead Triage",
    hint: "Qualify form fills and route buyers to sales",
    name: "Inbound Sales Lead Triage",
    description: "Scores inbound leads and drafts the first reply.",
    system_prompt: LEAD_PROMPT,
  },
  {
    type: "support_triage",
    label: "Customer Support Ticket Triage",
    hint: "Rank tickets by impact and escalate outages",
    name: "Customer Support Ticket Triage",
    description: "Ranks tickets by business impact and drafts a response.",
    system_prompt: SUPPORT_PROMPT,
  },
  {
    type: "custom",
    label: "Custom Pipeline",
    hint: "Write your own triage rules",
    name: "",
    description: "",
    system_prompt: CUSTOM_PROMPT,
  },
];

// Sample payloads -------------------------------------------------------------

export type SamplePayload = {
  id: string;
  label: string;
  payload: Record<string, unknown>;
};

export const DEMO_PRESET_IDS = [
  "enterprise_lead",
  "production_bug",
  "agency_partnership",
] as const;
export type DemoPresetId = (typeof DEMO_PRESET_IDS)[number];

/** Landing page sandbox. The visitor picks a preset, never the system prompt. */
export const DEMO_PRESETS: readonly (SamplePayload & { id: DemoPresetId })[] = [
  {
    id: "enterprise_lead",
    label: "Enterprise Sales Lead",
    payload: {
      source: "contact_form",
      name: "Priya Raman",
      email: "priya.raman@northwindlogistics.com",
      company: "Northwind Logistics",
      message:
        "We're evaluating triage tools for our 140-person ops team. Budget is around $40k/year and we need SSO. Can you share enterprise pricing and set up a demo next week?",
    },
  },
  {
    id: "production_bug",
    label: "Urgent Production Bug",
    payload: {
      ticket_id: "SUP-20418",
      from: "marcus@fieldstack.io",
      customer: { name: "Marcus Oyelaran", company: "Fieldstack", plan: "Business" },
      subject: "Checkout API returning 500s in production",
      body: "URGENT: since 09:40 UTC every checkout request fails with a 500. We're losing orders and nobody has replied to our first ticket. This is unacceptable.",
    },
  },
  {
    id: "agency_partnership",
    label: "Agency Partnership",
    payload: {
      event: "crm.contact.created",
      contact: {
        first_name: "Sofia",
        last_name: "Lindqvist",
        email: "sofia@brightharbor.agency",
        company: "Bright Harbor",
      },
      notes:
        "Runs a 12-person automation agency. Wants to talk about a partnership and reselling to their ecommerce clients. No fixed timeline.",
    },
  },
];

const DEMO_PROMPTS: Record<DemoPresetId, string> = {
  enterprise_lead: LEAD_PROMPT,
  production_bug: SUPPORT_PROMPT,
  agency_partnership: LEAD_PROMPT,
};

export function getDemoPrompt(preset: DemoPresetId | undefined): string {
  return DEMO_PROMPTS[preset ?? "enterprise_lead"];
}

/** Dashboard simulator. */
export const SIMULATOR_SAMPLES: readonly SamplePayload[] = [
  {
    id: "angry_customer",
    label: "Angry Enterprise Customer",
    payload: {
      source: "support_email",
      from: "dana.whitfield@meridianhealth.com",
      name: "Dana Whitfield",
      company: "Meridian Health",
      plan: "Enterprise",
      subject: "Third time asking: exports are still broken",
      message:
        "Our nightly exports have been broken for four days and my team is furious. We pay for enterprise support and still have no answer. If this isn't fixed today we will cancel the contract.",
    },
  },
  {
    id: "high_budget_lead",
    label: "High-Budget Inbound Lead",
    payload: {
      source: "pricing_page",
      name: "Tomás Herrera",
      email: "tomas@altaforge.com",
      company: "Altaforge",
      budget: "$120,000 / year",
      message:
        "We're replacing our current vendor this quarter and need pricing for 300 seats across three teams. Who can walk us through security review and rollout?",
    },
  },
  {
    id: "low_priority_spam",
    label: "Low-Priority / Spam",
    payload: {
      source: "contact_form",
      name: "Growth Team",
      email: "outreach@rank-booster.biz",
      message:
        "Hello dear, we offer guaranteed SEO backlinks and guest post placement to rank your website first. Reply for a free audit.",
    },
  },
];
