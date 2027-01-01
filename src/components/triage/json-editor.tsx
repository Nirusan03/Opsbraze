"use client";

import { JsonLines } from "@/components/triage/json-view";
import { cn } from "@/lib/utils";

/**
 * A plain textarea laid exactly over coloured source lines. The visible text
 * comes from the lines; the textarea keeps native editing, undo and selection.
 * Both layers must share font, padding and wrapping or the caret drifts.
 */
export function JsonEditor({
  value,
  onValueChange,
  className,
  ...props
}: Omit<React.ComponentProps<"textarea">, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  const gutter = Math.max(2, String(value.split("\n").length).length);
  return (
    <div
      className={cn(
        "flex flex-col overflow-auto bg-background font-mono text-xs/5 outline-2 -outline-offset-2 outline-transparent transition-colors duration-150 has-focus-visible:outline-ring has-aria-invalid:outline-critical",
        className,
      )}
    >
      <div className="relative flex-1 shrink-0">
        <pre
          aria-hidden
          className="p-4 font-mono wrap-break-word whitespace-pre-wrap text-syntax-punctuation"
        >
          <JsonLines source={value} />
        </pre>
        <textarea
          {...props}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          style={{ paddingLeft: `calc(${gutter}ch + 2rem)` }}
          className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent p-4 wrap-break-word whitespace-pre-wrap text-transparent caret-foreground outline-none selection:bg-primary/35 selection:text-transparent"
        />
      </div>
    </div>
  );
}
