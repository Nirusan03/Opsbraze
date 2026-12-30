import "server-only";

import { createClient } from "@supabase/supabase-js";

import { DB_TIMEOUT_MS } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Service role client. Bypasses Row Level Security, so only use it where there
 * is no user session (the ingest API) and always scope queries explicitly.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;

  return createClient<Database>(url, serviceRoleKey, {
    db: { timeout: DB_TIMEOUT_MS },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
