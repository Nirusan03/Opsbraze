/** Upper bound for one database call, so a hung database surfaces as an error. */
export const DB_TIMEOUT_MS = 8_000;

export type SupabaseEnv = { url: string; anonKey: string };

/** Returns null when Supabase has not been configured yet (fresh clone). */
export function getSupabaseEnv(): SupabaseEnv | null {
  // Must be spelled out in full: Next.js inlines these at build time.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

export function requireSupabaseEnv(): SupabaseEnv {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
    );
  }
  return env;
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

export function getIngestUrl(pipelineId: string): string {
  return `${getAppUrl()}/api/v1/ingest/${pipelineId}`;
}
