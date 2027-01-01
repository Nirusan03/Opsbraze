import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";

import { CopyField } from "@/components/dashboard/copy-field";
import { PageHeader } from "@/components/dashboard/page-header";
import { UpgradeButton } from "@/components/dashboard/upgrade-button";
import { UsageMeter } from "@/components/dashboard/usage-meter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getDashboardStats, getPipelines } from "@/lib/data";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [user, stats, pipelines] = await Promise.all([
    requireUser(),
    getDashboardStats(),
    getPipelines(),
  ]);

  return (
    <>
      <PageHeader title="Settings" description="Your account, usage and plan." />
      <div className="max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <CopyField label="Email" value={user.email} />
            <CopyField label="User ID" value={user.id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Plan and billing</CardTitle>
            <CardDescription>Usage counts towards the Starter plan you are on.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <UsageMeter
              label="Runs this month"
              used={stats.runs_this_month}
              limit={PLANS.starter.runsPerMonth}
            />
            <UsageMeter
              label="Pipelines"
              used={pipelines.length}
              limit={PLANS.starter.pipelines}
            />
          </CardContent>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <PlanOption plan={PLANS.starter} title="Free Starter">
              <p className="flex h-9 items-center justify-center gap-2 rounded-lg border text-sm text-muted-foreground">
                <CheckIcon aria-hidden className="size-4 text-low" />
                Current plan
              </p>
            </PlanOption>
            <PlanOption plan={PLANS.pro} title="Pro" highlighted>
              <UpgradeButton />
            </PlanOption>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function PlanOption({
  plan,
  title,
  highlighted = false,
  children,
}: {
  plan: (typeof PLANS)[keyof typeof PLANS];
  title: string;
  highlighted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border bg-background p-5",
        highlighted && "border-primary/40",
      )}
    >
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="text-sm text-muted-foreground">
          <span className="font-mono text-xl font-medium tracking-[-0.03em] text-foreground tabular-nums">
            ${plan.price}
          </span>{" "}
          /mo
        </p>
      </div>
      <ul className="mt-4 mb-6 space-y-2.5 text-sm text-muted-foreground">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2.5">
            <CheckIcon aria-hidden className="size-4" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </div>
  );
}
