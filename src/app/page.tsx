import Link from "next/link";

import { HowItWorks } from "@/components/landing/how-it-works";
import { LiveSandbox } from "@/components/landing/live-sandbox";
import { Pricing } from "@/components/landing/pricing";
import { ANCHORS, SiteHeader } from "@/components/landing/site-header";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { mockTriage } from "@/lib/ai/mock";
import { DEMO_PRESETS } from "@/lib/ai/presets";
import type { TriageResult } from "@/types/triage";

/** Made by the keyword engine at build time and labelled as samples in the sandbox. */
const SAMPLE_RESULTS: Record<string, TriageResult> = Object.fromEntries(
  DEMO_PRESETS.map(({ id, payload }) => [
    id,
    { ...mockTriage(payload), metadata: { model: "sample" } },
  ]),
);

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="border-b">
          <div className="plate relative">
            <div
              aria-hidden
              className="dot-grid pointer-events-none absolute inset-0 mask-[linear-gradient(100deg,transparent_35%,black_85%)]"
            />
            <div className="relative px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16">
              <p className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-[13px] font-medium text-muted-foreground">
                AI Operations & Webhook Triage
              </p>
              <h1 className="type-display mt-6 max-w-[56rem] text-[clamp(2.25rem,6vw,4rem)]">
                Turn messy inbound webhooks into structured, routed actions in seconds.
              </h1>
              <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <p className="max-w-[43rem] text-base/7 text-pretty text-muted-foreground sm:text-lg/[29px]">
                  Drop an Opsbraze webhook into your forms, CRM, or support desk. Extract entities,
                  score urgency, draft replies, and route to Slack or any{" "}
                  <span className="whitespace-nowrap">API—automatically.</span>
                </p>
                <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="max-sm:h-12">
                    <a href="#live-demo">Try Live Sandbox</a>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="max-sm:h-12">
                    <Link href="/signup">Get Started Free</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="live-demo" aria-labelledby="live-demo-title" className="scroll-mt-16 border-b">
          <div className="plate">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b px-4 py-5 sm:px-6">
              <h2 id="live-demo-title" className="font-semibold tracking-[-0.01em]">
                Live sandbox
              </h2>
              <p className="text-sm text-muted-foreground">
                No sign-up. Payloads are not stored. Five runs a minute.
              </p>
            </div>
            <LiveSandbox sampleResults={SAMPLE_RESULTS} />
          </div>
        </section>

        <HowItWorks />
        <Pricing />
      </main>

      <footer>
        <div className="plate flex flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
            {ANCHORS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="relative touch-target rounded-sm text-sm text-muted-foreground hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
          <p className="text-[13px] text-muted-foreground">
            © {new Date().getFullYear()} Opsbraze. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
