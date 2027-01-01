"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { maskSecret } from "@/lib/mask-secret";

/** One-line monospace value with a copy button. Secrets start masked. */
export function CopyField({
  label,
  value,
  secret = false,
}: {
  label: string;
  value: string;
  secret?: boolean;
}) {
  const [revealed, setRevealed] = useState(!secret);
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs/4 text-muted-foreground">{label}</p>
      <div className="flex h-10 items-center gap-0.5 rounded-lg border bg-background pr-1 pl-3">
        <code
          className="min-w-0 flex-1 truncate font-mono text-xs"
          title={revealed ? value : undefined}
        >
          {revealed ? value : maskSecret(value)}
        </code>
        {secret && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={revealed ? `Hide ${label}` : `Reveal ${label}`}
            onClick={() => setRevealed((current) => !current)}
          >
            {revealed ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        )}
        <CopyButton value={value} label={label} />
      </div>
    </div>
  );
}
