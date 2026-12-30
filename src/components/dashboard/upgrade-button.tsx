"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { PRO_CHECKOUT_URL } from "@/lib/plans";

/** Placeholder until NEXT_PUBLIC_PRO_CHECKOUT_URL points at a Polar or Creem checkout. */
export function UpgradeButton() {
  if (PRO_CHECKOUT_URL) {
    return (
      <Button asChild className="w-full">
        <a href={PRO_CHECKOUT_URL}>Upgrade to Pro</a>
      </Button>
    );
  }
  return (
    <Button
      className="w-full"
      onClick={() =>
        toast.info("Checkout is not connected yet", {
          description: "Set NEXT_PUBLIC_PRO_CHECKOUT_URL to a Polar or Creem checkout link.",
        })
      }
    >
      Upgrade to Pro
    </Button>
  );
}
