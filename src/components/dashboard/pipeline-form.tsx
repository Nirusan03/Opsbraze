"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";

import type { ActionResult, PipelineField, PipelineInput } from "@/app/dashboard/pipelines/actions";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Shared by the create and edit dialogs. */
export function PipelineForm({
  initial,
  submitLabel,
  onSubmit,
  onSaved,
}: {
  initial: PipelineInput;
  submitLabel: string;
  onSubmit: (input: PipelineInput) => Promise<ActionResult>;
  onSaved: (id: string) => void;
}) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<PipelineField, string>>>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await onSubmit(values).catch(
        (): ActionResult => ({ ok: false, error: "Could not reach the server. Try again." }),
      );
      if (result.ok) {
        onSaved(result.id);
      } else {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error);
      }
    });
  }

  function field(name: PipelineField) {
    return {
      id: `${id}-${name}`,
      name,
      value: values[name],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setValues((current) => ({ ...current, [name]: event.target.value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
      },
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    };
  }

  function errorFor(name: PipelineField) {
    return (
      errors[name] && (
        <p id={`${id}-${name}-error`} className="text-xs text-rose-300">
          {errors[name]}
        </p>
      )
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-name`}>Name</Label>
        <Input {...field("name")} placeholder="Inbound Sales Lead Triage" />
        {errorFor("name")}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-description`}>
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input {...field("description")} />
        {errorFor("description")}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-system_prompt`}>System prompt</Label>
        <Textarea
          {...field("system_prompt")}
          className="field-sizing-fixed h-40 resize-y font-mono text-xs leading-relaxed md:text-xs"
        />
        {errorFor("system_prompt")}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${id}-destination_webhook_url`}>
          Destination webhook URL{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          {...field("destination_webhook_url")}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://hooks.slack.com/services/…"
          className="font-mono text-xs md:text-xs"
        />
        {errorFor("destination_webhook_url") || (
          <p className="text-xs text-muted-foreground">
            Slack, Discord or any HTTP endpoint. Each result is sent here as JSON.
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <LoaderCircleIcon className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
