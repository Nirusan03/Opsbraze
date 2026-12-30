/** Only allows redirects back into the dashboard, never to another origin. */
export function safeNextPath(next: string | null | undefined): string {
  return next && /^\/dashboard(?:[/?]|$)/.test(next) ? next : "/dashboard";
}
