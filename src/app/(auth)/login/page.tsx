import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { getSupabaseEnv } from "@/lib/env";
import { safeNextPath } from "@/lib/safe-next";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  const { next, error } = await searchParams;
  return (
    <AuthForm
      mode="login"
      isConfigured={getSupabaseEnv() !== null}
      nextPath={safeNextPath(typeof next === "string" ? next : null)}
      initialError={
        error === "link"
          ? "That confirmation link is invalid or has expired. Log in, or sign up again to get a new one."
          : null
      }
    />
  );
}
