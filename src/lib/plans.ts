export const PLANS = {
  starter: {
    name: "Starter",
    price: 0,
    pipelines: 2,
    runsPerMonth: 100,
    features: ["2 pipelines", "100 runs per month", "Webhook routing"],
  },
  pro: {
    name: "Pro",
    price: 29,
    pipelines: Infinity,
    runsPerMonth: 5000,
    features: ["Unlimited pipelines", "5,000 runs per month", "Priority routing"],
  },
} as const;

/** Polar / Creem checkout link. Null until one is configured. */
export const PRO_CHECKOUT_URL = process.env.NEXT_PUBLIC_PRO_CHECKOUT_URL || null;

/** Where "Book a Call" goes. The fallback is a reserved domain that reaches nobody. */
export const CONTACT_URL =
  process.env.NEXT_PUBLIC_CONTACT_URL || "mailto:hello@example.com";
