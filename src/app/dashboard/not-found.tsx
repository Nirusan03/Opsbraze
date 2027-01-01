import { WorkflowIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/dashboard/empty-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <EmptyState
      title="This pipeline does not exist"
      icon={WorkflowIcon}
      action={
        <Button asChild>
          <Link href="/dashboard/pipelines">Go to pipelines</Link>
        </Button>
      }
    >
      It may have been deleted, or it belongs to another account.
    </EmptyState>
  );
}
