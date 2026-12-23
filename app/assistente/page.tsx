import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Chat } from "@/components/ai/Chat";
import { assistenteAttivo } from "@/lib/ai/attivo";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  title: "Di Riso AI: assistente per teloni e riparazioni",
  description: "Descrivi il tuo mezzo o manda una foto: Di Riso AI ti prepara la richiesta di preventivo per telone, laterali, tetto o riparazione.",
  path: "/assistente",
  noindex: true,
});

export default function AssistentePage() {
  if (!assistenteAttivo()) notFound();
  return (
    <main className="bg-ink">
      <div className="mx-auto max-w-3xl md:px-6 md:py-10">
        <h1 className="px-4 pt-6 font-display text-3xl font-bold text-white md:px-0 md:text-4xl">Di Riso AI</h1>
        <Chat className="mt-3 h-[calc(100dvh-10rem)] min-h-[480px] md:mt-5 md:rounded-2xl md:border md:border-avorio/15" />
      </div>
    </main>
  );
}
