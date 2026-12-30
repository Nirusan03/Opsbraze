import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabaseEnv } from "@/lib/env";

const AUTH_PAGES = new Set(["/login", "/signup"]);

/** Refreshes the Supabase session cookie and guards /dashboard. */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  let response = NextResponse.next({ request });

  /** Redirects while keeping any session cookies refreshed on this request. */
  const redirectTo = (path: string, params?: Record<string, string>) => {
    const url = new URL(path, request.nextUrl);
    for (const [key, value] of Object.entries(params ?? {})) {
      url.searchParams.set(key, value);
    }
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  };

  const env = getSupabaseEnv();
  if (!env) {
    // The landing page and sandbox work without Supabase. /login explains the rest.
    return isDashboard ? redirectTo("/login") : response;
  }

  const supabase = createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        // Stops CDNs from caching a response that carries a session cookie.
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Verifies the JWT and refreshes it when expired. Keep it directly after the
  // client is created: code in between can cause random sign-outs.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  if (isDashboard && !isSignedIn) {
    return redirectTo("/login", { next: `${pathname}${search}` });
  }
  if (AUTH_PAGES.has(pathname) && isSignedIn) {
    return redirectTo("/dashboard");
  }
  return response;
}
