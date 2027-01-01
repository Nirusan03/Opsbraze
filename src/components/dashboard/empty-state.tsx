import { InboxIcon, type LucideIcon } from "lucide-react";

export function EmptyState({
  title,
  children,
  action,
  icon: Icon = InboxIcon,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border bg-card px-6 py-14 text-center shadow-surface">
      <div
        aria-hidden
        className="dot-grid absolute inset-0 mask-[radial-gradient(60%_100%_at_50%_0%,black,transparent)]"
      />
      <div className="relative">
        <span className="mx-auto grid size-10 place-items-center rounded-lg border border-input bg-muted shadow-surface">
          <Icon aria-hidden strokeWidth={1.75} className="size-[18px] text-muted-foreground" />
        </span>
        <p className="mt-4 font-semibold tracking-[-0.01em]">{title}</p>
        <p className="mx-auto mt-1 max-w-[46ch] text-sm/[22px] text-muted-foreground">{children}</p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}
