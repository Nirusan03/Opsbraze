import { CheckIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CONTACT_URL, PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

const CELL = "relative flex flex-col px-4 py-8 sm:px-6";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 border-b">
      <div className="plate">
        <h2 className="type-display px-4 pt-20 pb-10 text-3xl sm:px-6 sm:text-[2.5rem] lg:pt-24 lg:pb-12">
          Pricing
        </h2>
        <div className="grid border-t lg:grid-cols-3">
          <PlanCell plan={PLANS.starter} cta="Get Started Free" />
          <PlanCell plan={PLANS.pro} cta="Start with Pro" highlighted />
          <div className={CELL}>
            <h3 className="font-semibold tracking-[-0.01em]">Custom AI Automation</h3>
            <p className="mt-4 max-w-[40ch] text-base/7 text-muted-foreground lg:text-lg/[29px]">
              Need a custom AI workflow or API integration for your team? Let&apos;s build it.
            </p>
            <div className="mt-auto pt-8">
              <Button asChild size="lg" variant="outline" className="w-full max-sm:h-12">
                <a href={CONTACT_URL}>Book a Call</a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlanCell({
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
      className={cn(CELL, "border-b lg:border-r lg:border-b-0", highlighted && "bg-card shadow-surface")}
    >
      {highlighted && (
        <span
          aria-hidden
          className="absolute inset-x-0 -top-px h-0.5 bg-primary shadow-[0_0_24px_0_rgb(59_130_246/0.5)]"
        />
      )}
      <h3 className="font-semibold tracking-[-0.01em]">{plan.name}</h3>
      <p className="mt-4 flex items-baseline gap-1.5">
        <span className="font-mono text-[2.75rem]/12 font-medium tracking-[-0.03em] tabular-nums">
          ${plan.price}
        </span>
        <span className="text-sm text-muted-foreground">/mo</span>
      </p>
      <ul className="mt-6 mb-10 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-3 text-sm">
            <CheckIcon aria-hidden className="size-4 text-muted-foreground" />
            {feature}
          </li>
        ))}
      </ul>
      <Button
        asChild
        size="lg"
        variant={highlighted ? "default" : "outline"}
        className="mt-auto w-full max-sm:h-12"
      >
        <Link href="/signup">{cta}</Link>
      </Button>
    </div>
  );
}
