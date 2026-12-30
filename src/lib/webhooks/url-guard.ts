import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { BlockList, isIP, type LookupFunction } from "node:net";

/**
 * Destination URLs are typed in by users and called from our server, so in
 * production they must never reach private networks or cloud metadata services.
 * Outside production, localhost is allowed for local testing.
 */
const allowPrivate = process.env.NODE_ENV !== "production";

const blocked = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(network, prefix, "ipv4");
}
for (const [network, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  blocked.addSubnet(network, prefix, "ipv6");
}

export const PRIVATE_DESTINATION_MESSAGE =
  "Destination points to a private or reserved network address.";

function isBlockedAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return true;
  return blocked.check(address, family === 6 ? "ipv6" : "ipv4");
}

/** Returns a user-facing problem with the URL, or null when it is acceptable. */
export function findDestinationUrlProblem(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "Enter a full URL, for example https://hooks.slack.com/services/…";
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return "The URL must start with https:// or http://.";
  }
  if (url.username || url.password) {
    return "Remove the username and password from the URL.";
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!allowPrivate && (host === "localhost" || (isIP(host) && isBlockedAddress(host)))) {
    return PRIVATE_DESTINATION_MESSAGE;
  }
  return null;
}

/**
 * DNS lookup that refuses private addresses. It runs as part of the connection
 * itself, so a hostname cannot pass a check and then resolve somewhere else.
 */
export const guardedLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
    if (error) return callback(error, "", 0);
    if (!allowPrivate && addresses.some((a) => isBlockedAddress(a.address))) {
      return callback(new Error(PRIVATE_DESTINATION_MESSAGE), "", 0);
    }
    if (options.all) {
      // Node passes `all` for Happy Eyeballs and then expects the full list.
      return callback(null, addresses);
    }
    callback(null, addresses[0].address, addresses[0].family);
  });
};
