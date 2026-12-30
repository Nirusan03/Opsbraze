import Link from "next/link";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { RunsTable } from "@/components/dashboard/runs-table";
import { Button } from "@/components/ui/button";
import { getDashboardStats, getRuns } from "@/lib/data";

const number = new Intl.NumberFormat("en-US");

export default async function OverviewPage() {
  const [stats, { runs }] = await Promise.all([
    getDashboardStats(),
    getRuns({ perPage: 10 }),
  ]);

  const kpis = [
    {
      label: "Total Runs",
      value: number.format(stats.total_runs),
      detail: `${number.format(stats.runs_this_month)} this month`,
    },
    {
      label: "Avg Latency",
      value: stats.avg_latency_ms === null ? "No data" : `${number.format(stats.avg_latency_ms)} ms`,
      detail: "AI triage time, successful runs",
    },
    {
      label: "High/Critical Urgency Caught",
      value: number.format(stats.urgent_runs),
      detail:
        stats.total_runs > 0
          ? `${Math.round((stats.urgent_runs / stats.total_runs) * 100)}% of all runs`
          : "No runs yet",
    },
    {
      label: "Webhook Success Rate",
      value:
        stats.webhooks_sent > 0
          ? `${Math.round((stats.webhooks_delivered / stats.webhooks_sent) * 100)}%`
          : "No data",
      detail:
        stats.webhooks_sent > 0
          ? `${number.format(stats.webhooks_delivered)} of ${number.format(stats.webhooks_sent)} delivered`
          : "No destination called yet",
    },
  ];

  return (
    <>
      <PageHeader title="Overview" />

      <dl className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="flex flex-col bg-card p-4">
            <dt className="text-sm text-muted-foreground">{kpi.label}</dt>
            <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{kpi.value}</dd>
            <dd className="mt-1 text-xs text-zinc-500">{kpi.detail}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-base font-medium">Recent runs</h2>
        {runs.length > 0 && (
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/logs">View all runs</Link>
          </Button>
        )}
      </div>
      {runs.length > 0 ? (
        <RunsTable runs={runs} />
      ) : (
        <EmptyState
          title="No runs yet"
          action={
            <Button asChild>
              <Link href="/dashboard/pipelines">Go to pipelines</Link>
            </Button>
          }
        >
          Create a pipeline, then send it a test payload from the simulator. Runs show up here.
        </EmptyState>
      )}
    </>
  );
}
