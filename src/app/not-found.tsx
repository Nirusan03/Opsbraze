import type { Metadata } from "next";
import Link from "next/link";

import { CenteredPlate } from "@/components/centered-plate";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <CenteredPlate>
      <Logo />
      <h1 className="mt-8 text-2xl/8 font-semibold tracking-[-0.025em]">Page not found</h1>
      <p className="mt-2 text-sm/[22px] text-muted-foreground">
        The link may be old, or the address may have a typo.
      </p>
      <Button asChild size="lg" className="mt-8 w-full max-sm:h-12">
        <Link href="/">Go to the home page</Link>
      </Button>
    </CenteredPlate>
  );
}
