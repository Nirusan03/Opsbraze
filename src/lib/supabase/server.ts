import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { DB_TIMEOUT_MS, requireSupabaseEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Runs as the signed-in user (RLS applies). Create a new one per request.
 */
export async function createClient() {
  // Read cookies first: it marks the page as dynamic, so a build without env
  // vars never tries to prerender the dashboard.
  const cookieStore = await cookies();
  const { url, anonKey } = requireSupabaseEnv();

  return createServerClient<Database>(url, anonKey, {
    db: { timeout: DB_TIMEOUT_MS },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot write cookies. Safe to ignore: src/proxy.ts
          // refreshes the session on every request.
        }
      },
    },
  });
}
