import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { getSupabaseEnv } from "@/lib/env";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <AuthForm
      mode="signup"
      isConfigured={getSupabaseEnv() !== null}
      nextPath="/dashboard"
      initialError={null}
    />
  );
}
