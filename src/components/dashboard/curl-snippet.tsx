import { CopyButton } from "@/components/copy-button";
import { maskSecret } from "@/lib/mask-secret";

const SAMPLE_BODY = `{"email":"dana@example.com","message":"Pricing for 80 seats?"}`;

function buildCurl(url: string, apiKey: string): string {
  return [
    `curl -X POST '${url}'`,
    `  -H 'Content-Type: application/json'`,
    `  -H 'x-opsbraze-key: ${apiKey}'`,
    `  -d '${SAMPLE_BODY}'`,
  ].join(" \\\n");
}

/** Shows the key masked. The copy button copies the working command. */
export function CurlSnippet({ url, apiKey }: { url: string; apiKey: string }) {
  return (
    <div className="min-w-0">
      {/* Same height as a field label; the taller button hangs over it. */}
      <div className="mb-1.5 flex h-4 items-center justify-between">
        <p className="text-xs/4 text-muted-foreground">Test it from a terminal</p>
        <CopyButton value={buildCurl(url, apiKey)} label="cURL command">
          Copy cURL
        </CopyButton>
      </div>
      <pre
        tabIndex={0}
        aria-label="cURL command"
        className="focus-ring-inset rounded-lg border bg-background px-4 py-3 font-mono text-xs/5 wrap-anywhere whitespace-pre-wrap text-syntax-string"
      >
        {buildCurl(url, maskSecret(apiKey))
          .split(/( -[XHd](?= )|\bPOST\b)/)
          .map((part, index) => (
            <span
              key={index}
              className={
                part === "POST"
                  ? "text-syntax-number"
                  : index % 2 === 1
                    ? "text-syntax-key"
                    : undefined
              }
            >
              {part}
            </span>
          ))}
      </pre>
    </div>
  );
}
