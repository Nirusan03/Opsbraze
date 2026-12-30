"use client";

import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { createPipeline } from "@/app/dashboard/pipelines/actions";
import { PipelineForm } from "@/components/dashboard/pipeline-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PIPELINE_PRESETS } from "@/lib/ai/presets";
import { cn } from "@/lib/utils";

export function CreatePipelineDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState(PIPELINE_PRESETS[0]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPreset(PIPELINE_PRESETS[0]);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <PlusIcon />
          Create Pipeline
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] overflow-y-auto p-5 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">Create pipeline</DialogTitle>
          <DialogDescription>
            Start from a preset. You can change everything below before saving.
          </DialogDescription>
        </DialogHeader>

        <div role="group" aria-label="Presets" className="grid gap-2 sm:grid-cols-3">
          {PIPELINE_PRESETS.map((option) => {
            const isSelected = option.type === preset.type;
            return (
              <button
                key={option.type}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setPreset(option)}
                className={cn(
                  "flex flex-col rounded-lg border p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "border-zinc-400 bg-accent" : "hover:border-zinc-600",
                )}
              >
                <span className="block text-sm font-medium">{option.label}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{option.hint}</span>
              </button>
            );
          })}
        </div>

        <PipelineForm
          // Remount so the fields take the newly chosen preset's text.
          key={preset.type}
          initial={{
            type: preset.type,
            name: preset.name,
            description: preset.description,
            system_prompt: preset.system_prompt,
            destination_webhook_url: "",
          }}
          submitLabel="Create pipeline"
          onSubmit={createPipeline}
          onSaved={(id) => {
            setOpen(false);
            toast.success("Pipeline created");
            router.push(`/dashboard/pipelines/${id}`);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
