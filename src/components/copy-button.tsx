"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type CopyButtonProps = Omit<React.ComponentProps<typeof Button>, "value" | "onClick"> & {
  value: string;
  /** What is being copied, e.g. "Webhook URL". Used in the toast and for screen readers. */
  label: string;
};

export function CopyButton({ value, label, children, ...props }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy", {
        description: "Your browser blocked clipboard access. Select the text and copy it.",
      });
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size={children ? "sm" : "icon-sm"}
      aria-label={children ? undefined : `Copy ${label}`}
      {...props}
      onClick={copy}
    >
      {copied ? <CheckIcon className="text-low" /> : <CopyIcon />}
      {children}
    </Button>
  );
}
