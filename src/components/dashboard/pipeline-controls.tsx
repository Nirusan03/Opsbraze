"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  deletePipeline,
  setPipelineActive,
  updatePipeline,
} from "@/app/dashboard/pipelines/actions";
import { PipelineForm } from "@/components/dashboard/pipeline-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import type { Pipeline } from "@/types/database";

const UNREACHABLE = { ok: false, error: "Could not reach the server. Try again." } as const;

export function PipelineActiveSwitch({ pipeline }: { pipeline: Pipeline }) {
  const [isActive, setOptimisticActive] = useOptimistic(pipeline.is_active);
  const [, startTransition] = useTransition();

  return (
    <label className="flex shrink-0 items-center gap-2.5 text-[13px] text-muted-foreground">
      {isActive ? "Active" : "Paused"}
      <Switch
        checked={isActive}
        aria-label={`${pipeline.name} is active`}
        onCheckedChange={(next) =>
          startTransition(async () => {
            setOptimisticActive(next);
            const result = await setPipelineActive(pipeline.id, next).catch(() => UNREACHABLE);
            if (result.ok) toast.success(next ? "Pipeline resumed" : "Pipeline paused");
            else toast.error(result.error);
          })
        }
      />
    </label>
  );
}

export function EditPipelineDialog({
  pipeline,
  variant = "outline",
}: {
  pipeline: Pipeline;
  variant?: "outline" | "ghost";
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size="sm">
          <PencilIcon />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] gap-6 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle>Edit pipeline</DialogTitle>
          <DialogDescription>
            Changes apply to the next payload. The webhook URL and API key stay the same.
          </DialogDescription>
        </DialogHeader>
        <PipelineForm
          initial={{
            type: pipeline.type ?? "custom",
            name: pipeline.name,
            description: pipeline.description ?? "",
            system_prompt: pipeline.system_prompt,
            destination_webhook_url: pipeline.destination_webhook_url ?? "",
          }}
          submitLabel="Save changes"
          onSubmit={(input) => updatePipeline(pipeline.id, input)}
          onSaved={() => {
            setOpen(false);
            toast.success("Changes saved");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

export function DeletePipelineDialog({
  pipeline,
  redirectTo,
}: {
  pipeline: Pipeline;
  /** Where to go afterwards, when the current page belongs to the pipeline. */
  redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function confirmDelete() {
    startTransition(async () => {
      const result = await deletePipeline(pipeline.id).catch(() => UNREACHABLE);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success("Pipeline deleted");
      if (redirectTo) router.replace(redirectTo);
      else router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete ${pipeline.name}`}
          className="hover:bg-critical-tint hover:text-critical"
        >
          <Trash2Icon />
        </Button>
      </DialogTrigger>
      <DialogContent className="p-5 sm:max-w-md sm:p-6">
        <DialogHeader>
          <DialogTitle>Delete this pipeline?</DialogTitle>
          <DialogDescription>
            {pipeline.name} and all of its run logs will be removed. Its webhook URL stops working
            immediately. This cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2 pt-2">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button variant="destructive" onClick={confirmDelete} loading={isPending}>
            Delete pipeline
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
