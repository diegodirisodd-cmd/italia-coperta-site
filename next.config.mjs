/**
 * Security headers — vedi SECURITY-AUDIT.md, finding S-05 e S-12.
 *
 * CSP **enforced** e **senza nonce**. Fino a dicembre 2026 il sito era su
 * Next 14.2, che aveva un advisory XSS aperto proprio sui nonce CSP con l'App
 * Router (GHSA-ffhc-5mcf-pf4q) e nessuna patch futura: per questo la strada
 * scelta era 'unsafe-inline' per stili e blocchi JSON-LD inline.
 *
 * Ora il sito è su Next 16. I nonce sono possibili, ma richiedono un `proxy.ts`
 * che generi un nonce per ogni richiesta e rendono dinamiche tutte le pagine
 * (oggi sono statiche e servite dalla CDN): è una scelta da fare a parte,
 * valutando il costo in velocità. Con 'unsafe-inline' questa CSP NON protegge
 * dall'XSS inline: dà frame-ancestors, object-src, base-uri, form-action e il
 * confinamento delle destinazioni di rete.
 */

const isDev = process.env.NODE_ENV === "development";

/** Host di Cloudflare Turnstile: script del widget, iframe della sfida e
 *  chiamate di verifica/telemetria. Senza questi la CSP enforced romperebbe
 *  l'anti-spam su tutte le form (S-02). */
const TURNSTILE = "https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  // 'unsafe-inline' copre i <script type="application/ld+json"> delle pagine.
  // In dev Next usa eval per l'HMR: in produzione 'unsafe-eval' non c'è.
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}${isDev ? " 'unsafe-eval'" : ""}`,
  // Next inietta gli stili critici inline; next/font fa lo stesso.
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://*.supabase.co ${TURNSTILE}`,
  // La sfida Turnstile gira in un iframe servito da Cloudflare.
  `frame-src ${TURNSTILE}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // Ora che la policy è enforced questa direttiva è finalmente attiva
  // (in Report-Only veniva ignorata dal browser).
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Content-Security-Policy", value: csp },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // S-12: non annunciare lo stack a ogni risposta.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
