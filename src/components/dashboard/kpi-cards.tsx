export type Kpi = { label: string; value: string; detail: string };

/** Four cards on wide screens, one compact panel of rows on a phone. */
export function KpiCards({ kpis }: { kpis: Kpi[] }) {
  return (
    <dl className="max-sm:divide-y max-sm:overflow-hidden max-sm:rounded-xl max-sm:border max-sm:bg-card max-sm:shadow-surface sm:grid sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {kpis.map(({ label, value, detail }) => (
        <div
          key={label}
          className="grid grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 sm:flex sm:flex-col sm:items-start sm:rounded-xl sm:border sm:bg-card sm:p-5 sm:shadow-surface"
        >
          <dt className="text-sm max-sm:font-medium sm:text-[13px]/5 sm:text-muted-foreground">
            {label}
          </dt>
          <dd className="row-span-2 font-mono text-2xl font-medium tracking-[-0.05em] tabular-nums sm:mt-2 sm:text-[28px]/9">
            {value}
          </dd>
          <dd className="text-xs text-subtle tabular-nums sm:mt-1">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
