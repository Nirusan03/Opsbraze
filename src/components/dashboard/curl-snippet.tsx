import { CopyButton } from "@/components/copy-button";
import { maskSecret } from "@/lib/mask-secret";

const SAMPLE_BODY = `{"name":"Dana Whitfield","email":"dana@example.com","message":"Need pricing for 80 seats"}`;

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
      <div className="mb-1 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Test it from a terminal</p>
        <CopyButton value={buildCurl(url, apiKey)} label="cURL command">
          Copy cURL
        </CopyButton>
      </div>
      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed text-zinc-300 outline-none focus-visible:border-ring"
      >
        {buildCurl(url, maskSecret(apiKey))}
      </pre>
    </div>
  );
}
