import { cn } from "@/lib/utils";

const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

/** Read-only JSON with light syntax contrast. */
export function JsonView({ value, className }: { value: unknown; className?: string }) {
  const source = JSON.stringify(value, null, 2) ?? "null";
  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const match of source.matchAll(TOKEN)) {
    if (match.index > cursor) parts.push(source.slice(cursor, match.index));
    const [token, string, colon] = match;
    parts.push(
      <span
        key={match.index}
        className={string ? (colon ? "text-zinc-400" : "text-zinc-100") : "text-amber-200"}
      >
        {token}
      </span>,
    );
    cursor = match.index + token.length;
  }
  parts.push(source.slice(cursor));

  return (
    <pre
      tabIndex={0}
      className={cn(
        "overflow-auto rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-zinc-500 outline-none focus-visible:border-ring",
        className,
      )}
    >
      {parts}
    </pre>
  );
}
