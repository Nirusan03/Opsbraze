import { CheckIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CONTACT_URL, PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 border-t">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <h2 className="type-display text-3xl sm:text-4xl">Pricing</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <PlanCard plan={PLANS.starter} cta="Get Started Free" />
          <PlanCard plan={PLANS.pro} cta="Start with Pro" highlighted />
        </div>

        <div className="mt-4 flex flex-col gap-6 rounded-xl border border-dashed border-zinc-700 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">Custom AI Automation</h3>
            <p className="mt-1.5 max-w-[60ch] text-zinc-300">
              Need a custom AI workflow or API integration for your team? Let&apos;s build it.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="px-4">
            <a href={CONTACT_URL}>Book a Call</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

function PlanCard({
  plan,
  cta,
  highlighted = false,
}: {
  plan: (typeof PLANS)[keyof typeof PLANS];
  cta: string;
  highlighted?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border p-6 sm:p-8",
        highlighted && "border-zinc-500 bg-card",
      )}
    >
      <h3 className="text-lg font-semibold tracking-tight">{plan.name}</h3>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="type-display text-5xl">${plan.price}</span>
        <span className="text-muted-foreground">/mo</span>
      </p>
      <ul className="mt-6 mb-8 space-y-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2.5 text-sm">
            <CheckIcon aria-hidden className="size-4 text-muted-foreground" />
            {feature}
          </li>
        ))}
      </ul>
      <Button asChild size="lg" variant={highlighted ? "default" : "outline"} className="mt-auto">
        <Link href="/signup">{cta}</Link>
      </Button>
    </div>
  );
}
