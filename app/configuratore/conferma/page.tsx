import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import { Suspense } from "react";
import { ConfermaContent } from "./ConfermaContent";

export const metadata: Metadata = {
  ...pageMeta({
  title: "Richiesta inviata — Configuratore",
  description:
    "La tua richiesta è stata inviata a Di Riso Teloni.",
  path: "/configuratore/conferma",
  noindex: true,
}),
  robots: { index: false, follow: false },
};

export default function ConfermaPage() {
  return (
    <main className="bg-ink-soft px-6 py-24 md:px-10">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={<div className="text-center text-avorio/50">Caricamento…</div>}>
          <ConfermaContent />
        </Suspense>
      </div>
    </main>
  );
}
