"use client";

import { LogOutIcon } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

/** Submit button of the sign-out form. */
export function SignOutButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="ghost"
      loading={pending}
      className="w-full justify-start gap-3 px-3 max-md:h-11"
    >
      <LogOutIcon />
      Sign Out
    </Button>
  );
}
