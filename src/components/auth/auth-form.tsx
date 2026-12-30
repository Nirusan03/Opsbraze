"use client";

import { isAuthError, type AuthError } from "@supabase/supabase-js";
import { LoaderCircleIcon, MailCheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

const MIN_PASSWORD_LENGTH = 8;

const COPY = {
  login: {
    title: "Log in to Opsbraze",
    submit: "Log in",
    pending: "Logging in",
    switchText: "New here?",
    switchLabel: "Create an account",
    switchHref: "/signup",
  },
  signup: {
    title: "Create your account",
    submit: "Create account",
    pending: "Creating account",
    switchText: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
} as const;

export function AuthForm({
  mode,
  isConfigured,
  nextPath,
  initialError,
}: {
  mode: "login" | "signup";
  isConfigured: boolean;
  nextPath: string;
  initialError: string | null;
}) {
  const router = useRouter();
  const [error, setError] = useState(initialError);
  const [isPending, setIsPending] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const copy = COPY[mode];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    setError(null);
    setIsPending(true);
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        if (!data.session) {
          // The project requires email confirmation before the first login.
          setConfirmationEmail(email);
          setIsPending(false);
          return;
        }
      }
      // Leave the button pending while the dashboard loads.
      router.replace(nextPath);
      router.refresh();
    } catch (error) {
      setError(describeAuthError(error));
      setIsPending(false);
    }
  }

  if (confirmationEmail) {
    return (
      <div role="status">
        <MailCheckIcon aria-hidden className="size-6 text-emerald-400" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          We sent a confirmation link to{" "}
          <span className="text-foreground">{confirmationEmail}</span>. Open it in this
          browser to finish creating your account.
        </p>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>

      {!isConfigured && (
        <p className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm leading-relaxed text-amber-200">
          Supabase is not connected yet. Add your project URL and keys to{" "}
          <code className="font-mono text-xs">.env.local</code>, then restart the server.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-9"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "signup" ? MIN_PASSWORD_LENGTH : undefined}
            aria-describedby={mode === "signup" ? "password-hint" : undefined}
            required
            className="h-9"
          />
          {mode === "signup" && (
            <p id="password-hint" className="text-xs text-muted-foreground">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-rose-300">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending || !isConfigured}
        >
          {isPending && <LoaderCircleIcon className="animate-spin" />}
          {isPending ? copy.pending : copy.submit}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        {copy.switchText}{" "}
        <Link
          href={copy.switchHref}
          className="rounded-sm text-foreground underline underline-offset-4"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </>
  );
}

const AUTH_MESSAGES: Partial<Record<NonNullable<AuthError["code"]>, string>> = {
  invalid_credentials: "Email or password is incorrect.",
  email_not_confirmed: "Confirm your email first. The link is in your inbox.",
  user_already_exists: "An account with this email already exists. Log in instead.",
  email_exists: "An account with this email already exists. Log in instead.",
  over_email_send_rate_limit: "Too many emails sent. Wait a few minutes, then try again.",
  over_request_rate_limit: "Too many attempts. Wait a few minutes, then try again.",
  signup_disabled: "Sign-ups are turned off for this workspace.",
};

function describeAuthError(error: unknown): string {
  if (isAuthError(error)) {
    if (error.name === "AuthRetryableFetchError") {
      return "Could not reach the login service. Check your connection and try again.";
    }
    return (error.code && AUTH_MESSAGES[error.code]) || error.message;
  }
  return "Something went wrong. Try again.";
}
