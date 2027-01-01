"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert" className="mx-auto max-w-md py-24 text-center">
      <h1 className="text-xl font-semibold tracking-[-0.02em]">This page did not load</h1>
      <p className="mt-2 text-sm/[22px] text-muted-foreground">
        We could not fetch your data. This is usually temporary, so try again in a moment.
      </p>
      <Button className="mt-6" onClick={() => retry()}>
        Try again
      </Button>
      {digest && <p className="mt-6 font-mono text-xs text-subtle">Error {digest}</p>}
    </div>
  );
}
