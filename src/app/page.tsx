import Link from "next/link";

import { HowItWorks } from "@/components/landing/how-it-works";
import { LiveSandbox } from "@/components/landing/live-sandbox";
import { Pricing } from "@/components/landing/pricing";
import { SiteHeader } from "@/components/landing/site-header";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
          <Badge variant="outline" className="h-6 rounded-md px-2.5 text-zinc-300">
            AI Operations & Webhook Triage
          </Badge>
          <h1 className="type-display mt-5 max-w-[21ch] text-[clamp(2.375rem,6.2vw,4.5rem)]">
            Turn messy inbound webhooks into structured, routed actions in seconds.
          </h1>
          <div className="mt-7 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-[62ch] text-base leading-relaxed text-pretty text-zinc-400 sm:text-lg sm:leading-relaxed">
              Drop an Opsbraze webhook into your forms, CRM, or support desk. Extract entities,
              score urgency, draft replies, and route to Slack or any{" "}
              <span className="whitespace-nowrap">API—automatically.</span>
            </p>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Button asChild size="lg" className="h-10 px-4">
                <a href="#live-demo">Try Live Sandbox</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-10 px-4">
                <Link href="/signup">Get Started Free</Link>
              </Button>
            </div>
          </div>
        </section>

        <section
          id="live-demo"
          aria-labelledby="live-demo-title"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-14 pb-20 sm:px-6 lg:pb-28"
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="live-demo-title" className="text-lg font-semibold tracking-tight">
              Live sandbox
            </h2>
            <p className="text-sm text-muted-foreground">
              No sign-up. Payloads are not stored. Five runs a minute.
            </p>
          </div>
          <LiveSandbox />
        </section>

        <HowItWorks />
        <Pricing />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <Logo className="text-zinc-300" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Opsbraze. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
