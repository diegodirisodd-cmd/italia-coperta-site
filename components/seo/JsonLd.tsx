import { jsonLdScriptProps } from "@/lib/seo/schema";

/**
 * Blocco JSON-LD renderizzato lato server (nessun "use client"): è nell'HTML
 * che Google riceve, senza aspettare l'idratazione. La CSP lo consente
 * ('unsafe-inline' in script-src, vedi next.config.mjs) e comunque un
 * application/ld+json non viene eseguito dal browser.
 */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScriptProps(data)} />;
}
