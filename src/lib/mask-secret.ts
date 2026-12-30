/** Keeps the prefix and last four characters, e.g. obz_••••••••••••••••9f3a. */
export function maskSecret(value: string): string {
  return `${value.slice(0, 4)}${"•".repeat(16)}${value.slice(-4)}`;
}
