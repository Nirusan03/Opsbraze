import { CheckIcon } from "lucide-react";
import type { Metadata } from "next";

import { CopyField } from "@/components/dashboard/copy-field";
import { PageHeader } from "@/components/dashboard/page-header";
import { UpgradeButton } from "@/components/dashboard/upgrade-button";
import { ToneBadge } from "@/components/triage/badges";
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

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [user, stats, pipelines] = await Promise.all([
    requireUser(),
    getDashboardStats(),
    getPipelines(),
  ]);

  return (
    <>
      <PageHeader title="Settings" />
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
            <CardDescription>
              This month you have used {stats.runs_this_month.toLocaleString("en-US")} of{" "}
              {PLANS.starter.runsPerMonth} runs and {pipelines.length} of {PLANS.starter.pipelines}{" "}
              pipelines included in Starter.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <PlanOption plan={PLANS.starter} title="Free Starter">
              <ToneBadge tone="emerald" className="h-8 w-full">
                Current plan
              </ToneBadge>
            </PlanOption>
            <PlanOption plan={PLANS.pro} title="Pro">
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
  children,
}: {
  plan: (typeof PLANS)[keyof typeof PLANS];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-lg border bg-background p-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">
          <span className="text-lg font-semibold text-foreground">${plan.price}</span>/mo
        </p>
      </div>
      <ul className="mt-3 mb-5 space-y-1.5 text-sm text-zinc-300">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <CheckIcon aria-hidden className="size-4 text-muted-foreground" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </div>
  );
}
