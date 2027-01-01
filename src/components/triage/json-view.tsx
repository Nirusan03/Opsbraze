import { cn } from "@/lib/utils";

const TOKEN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

/** Past this size the lines are shown without colour, which keeps typing instant. */
const MAX_HIGHLIGHTED_LENGTH = 20_000;

function highlight(line: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (match.index > cursor) parts.push(line.slice(cursor, match.index));
    const [whole, string, colon] = match;
    const token = string ?? whole;
    parts.push(
      <span
        key={match.index}
        className={
          string
            ? colon
              ? "text-syntax-key"
              : "text-syntax-string"
            : "text-syntax-number"
        }
      >
        {token}
      </span>,
    );
    cursor = match.index + token.length;
  }
  parts.push(line.slice(cursor));
  return parts;
}

/**
 * Numbered, coloured source lines. Works line by line, so half-typed JSON in
 * the editor still gets sensible colours.
 */
export function JsonLines({
  source,
  hangingIndent = false,
}: {
  source: string;
  /** Aligns wrapped text under its own line. Must stay off behind a textarea. */
  hangingIndent?: boolean;
}) {
  const lines = source.split("\n");
  const isColoured = source.length <= MAX_HIGHLIGHTED_LENGTH;
  const gutter = `${Math.max(2, String(lines.length).length)}ch + 1rem`;

  return lines.map((line, index) => {
    const indent = hangingIndent ? line.length - line.trimStart().length + 2 : 0;
    return (
      <span
        key={index}
        className="code-line"
        data-line={index + 1}
        style={
          {
            "--gutter": `calc(${gutter})`,
            ...(indent && {
              paddingLeft: `calc(${gutter} + ${indent}ch)`,
              textIndent: `-${indent}ch`,
            }),
          } as React.CSSProperties
        }
      >
        {isColoured ? highlight(line) : line}
        {index < lines.length - 1 && "\n"}
      </span>
    );
  });
}

/** Read-only JSON viewer. */
export function JsonView({ value, className }: { value: unknown; className?: string }) {
  return (
    <pre
      tabIndex={0}
      aria-label="JSON"
      className={cn(
        "focus-ring-inset overflow-auto rounded-lg border bg-background p-4 font-mono text-xs/5 wrap-break-word whitespace-pre-wrap text-syntax-punctuation",
        className,
      )}
    >
      <JsonLines source={JSON.stringify(value, null, 2) ?? "null"} hangingIndent />
    </pre>
  );
}
