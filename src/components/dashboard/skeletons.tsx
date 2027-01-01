import { Skeleton } from "@/components/ui/skeleton";

export function PageHeaderSkeleton({ description = false }: { description?: boolean }) {
  return (
    <div className="mb-8">
      <Skeleton className="h-8 w-44" />
      {description && <Skeleton className="mt-2 h-4 w-72 max-w-full" />}
    </div>
  );
}

export function KpiSkeleton() {
  return (
    <div className="max-sm:divide-y max-sm:rounded-xl max-sm:border max-sm:bg-card sm:grid sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="flex items-center justify-between px-4 py-3.5 sm:block sm:rounded-xl sm:border sm:bg-card sm:p-5"
        >
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-7 w-20 sm:mt-3" />
          <Skeleton className="mt-3 hidden h-3 w-32 sm:block" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="divide-y overflow-hidden rounded-xl border bg-card shadow-surface">
      <div className="h-9" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-11 items-center gap-6 px-4">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-6 w-18" />
          <Skeleton className="hidden h-6 w-20 sm:block" />
          <Skeleton className="hidden h-6 w-20 lg:block" />
        </div>
      ))}
    </div>
  );
}

export function PipelineCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-surface">
      <Skeleton className="h-5 w-56 max-w-full" />
      <Skeleton className="mt-3 h-4 w-72 max-w-full" />
      <Skeleton className="mt-8 h-10 w-full" />
      <Skeleton className="mt-8 h-10 w-full" />
    </div>
  );
}

/** Tells screen readers that content is on its way; the shapes stay hidden from them. */
export function LoadingRegion({ children }: { children: React.ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden>{children}</div>
    </div>
  );
}
