import type { Json } from "@/types/database";

const MAX_DEPTH = 64;

export class BodyError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 413,
  ) {
    super(message);
    this.name = "BodyError";
  }
}

/** Reads a JSON object or array from a request, with a size limit. */
export async function readJsonBody(
  request: Request,
  maxBytes: number,
): Promise<{ [key: string]: Json | undefined } | Json[]> {
  const tooLarge = new BodyError(
    `Payload is too large. The limit is ${Math.floor(maxBytes / 1024)} KB.`,
    413,
  );
  if (Number(request.headers.get("content-length")) > maxBytes) throw tooLarge;

  const text = await request.text();
  if (Buffer.byteLength(text) > maxBytes) throw tooLarge;

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new BodyError("Request body is not valid JSON.", 400);
  }
  if (typeof body !== "object" || body === null) {
    throw new BodyError("Request body must be a JSON object or array.", 400);
  }
  return toStorableJson(body, 0) as { [key: string]: Json | undefined } | Json[];
}

/**
 * Postgres jsonb rejects NUL characters and unpaired surrogates, both of which
 * are legal in JSON. Clean them so a run is never lost over one bad character.
 */
function toStorableJson(value: unknown, depth: number): Json {
  if (depth > MAX_DEPTH) {
    throw new BodyError(`JSON is nested more than ${MAX_DEPTH} levels deep.`, 400);
  }
  if (typeof value === "string") return cleanString(value);
  if (Array.isArray(value)) return value.map((v) => toStorableJson(v, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [cleanString(k), toStorableJson(v, depth + 1)]),
    );
  }
  return value as Json;
}

function cleanString(value: string): string {
  return value.replaceAll("\u0000", "").toWellFormed();
}
