import { ActivityIcon, SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/dashboard/empty-state";
import { LogFilters } from "@/components/dashboard/log-filters";
import { PageHeader } from "@/components/dashboard/page-header";
import { RunsTable } from "@/components/dashboard/runs-table";
import { Button } from "@/components/ui/button";
import { getRuns, RUNS_PER_PAGE } from "@/lib/data";
import { URGENCY_LEVELS } from "@/types/triage";

export const metadata: Metadata = { title: "Run Logs" };

const STATUSES = ["success", "failed"] as const;

type SearchParams = Record<string, string | string[] | undefined>;

export default async function LogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const read = (key: string) => (typeof params[key] === "string" ? params[key] : "");

  const search = read("q").trim().slice(0, 100);
  const urgency = URGENCY_LEVELS.find((level) => level === read("urgency"));
  const status = STATUSES.find((value) => value === read("status"));
  const page = Math.max(1, Number.parseInt(read("page"), 10) || 1);

  const { runs, total } = await getRuns({ search, urgency, status, page });
  const values = { q: search, urgency: urgency ?? "", status: status ?? "" };
  const hasFilters = Boolean(search || urgency || status);

  const pageHref = (target: number) => {
    const next = new URLSearchParams(Object.entries(values).filter(([, value]) => value));
    if (target > 1) next.set("page", String(target));
    const query = next.toString();
    return query ? `/dashboard/logs?${query}` : "/dashboard/logs";
  };

  const first = (page - 1) * RUNS_PER_PAGE + 1;
  const last = first + runs.length - 1;

  return (
    <>
      <PageHeader title="Run Logs" description="Every payload your pipelines have triaged." />
      <LogFilters values={values} />

      {runs.length > 0 ? (
        <>
          <RunsTable runs={runs} />
          <div className="mt-4 flex items-center justify-between gap-4 text-sm text-muted-foreground">
            <p className="text-[13px] tabular-nums">
              {first} to {last} of {total.toLocaleString("en-US")}
            </p>
            <div className="flex gap-2">
              <PageLink href={pageHref(page - 1)} disabled={page === 1}>
                Previous
              </PageLink>
              <PageLink href={pageHref(page + 1)} disabled={last >= total}>
                Next
              </PageLink>
            </div>
          </div>
        </>
      ) : page > 1 ? (
        <EmptyState
          title="Nothing on this page"
          action={
            <Button asChild variant="outline">
              <Link href={pageHref(1)}>Go to the first page</Link>
            </Button>
          }
        >
          There are fewer runs than this page number needs.
        </EmptyState>
      ) : hasFilters ? (
        <EmptyState title="No runs match these filters" icon={SearchXIcon}>
          Try a shorter search, or clear the filters to see every run.
        </EmptyState>
      ) : (
        <EmptyState
          title="No runs yet"
          icon={ActivityIcon}
          action={
            <Button asChild>
              <Link href="/dashboard/pipelines">Go to pipelines</Link>
            </Button>
          }
        >
          Runs appear here as soon as a pipeline receives its first payload.
        </EmptyState>
      )}
    </>
  );
}

function PageLink({
  href,
  disabled,
  children,
}: {
  href: string;
  disabled: boolean;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <Button variant="outline" size="sm" disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="sm">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
