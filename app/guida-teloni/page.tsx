import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import { SectionKicker } from "@/components/SectionKicker";
import { Faq } from "@/components/Faq";
import { faqPageSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const metadata: Metadata = pageMeta({
  title: "Tipi di teloni per camion: guida completa",
  description:
    "Guida ai teloni per camion: tipi di telo, materiali in PVC, misure, quanto dura un telone e quando ripararlo. Dall'esperienza Di Riso Teloni, dal 1950.",
  path: "/guida-teloni",
});

const link = "text-primary-on-dark underline underline-offset-2 hover:text-avorio";

// FAQ visibili in pagina: stessi dati del FAQPage JSON-LD. Solo informazioni
// già presenti sul sito (settori, riparazione, configuratore), nessuna cifra
// inventata su prezzi o durate.
const FAQ_GUIDA = [
  {
    question: "Quali sono i tipi di teloni per camion?",
    answer:
      "I principali sono il telone laterale (fisso, removibile o scorrevole), il telone tetto, anche scorrevole, e il telo posteriore. Sui centinati si usano teloni alla francese o a soffietto e cappotte ad archi; per chi trasporta merce delicata ci sono teli fissi ad alta tenuta.",
  },
  {
    question: "Di che materiale è fatto un telone per camion?",
    answer:
      "Di PVC spalmato, in grammature diverse a seconda dell'uso: un telo da trasporto quotidiano richiede più resistenza di una copertura stagionale. Per gli usi più gravosi c'è il PVC ad alta grammatura; la finitura può essere lucida od opaca.",
  },
  {
    question: "Quanto dura un telone per camion?",
    answer:
      "Dipende da quanto lavora il mezzo, dall'esposizione a sole e intemperie, dalla grammatura del PVC e dallo stato di occhielli, cinghie e cuciture. Un telo su misura che resta ben teso si usura meno di uno adattato, e riparare subito strappi e fori evita che il danno si allarghi.",
  },
  {
    question: "Telone o toldo: c'è differenza?",
    answer:
      "No, sono la stessa cosa: in alcune zone d'Italia il telone del camion viene chiamato toldo. Indica la copertura in PVC o tessuto tecnico che protegge il carico.",
  },
  {
    question: "Come si prendono le misure per un telone nuovo?",
    answer:
      "Servono lunghezza e altezza del telo, larghezza del mezzo, altezza da terra, numero di centine o piantoni e, per il tetto, il numero di travetti. Se preferisci, il rilievo misure lo facciamo noi gratuitamente, in tutta Italia.",
  },
  {
    question: "Un telone strappato si può riparare?",
    answer:
      "Quasi sempre sì: strappi, fori, occhielli e cuciture aperte si riparano con saldatura ad alta frequenza e PVC compatibile con il telo originale. Uno strappo richiede in genere circa 45 minuti; se il danno è troppo esteso consigliamo il telo nuovo.",
  },
];

const CORRELATI = [
  { href: "/settori/teloni-automezzi", t: "Teloni per camion su misura", d: "Bilici, motrici, rimorchi e centinati, con rilievo misure e montaggio." },
  { href: "/riparazione-rapida", t: "Riparazione rapida", d: "Strappi, occhielli e teli tetto: prenota l'intervento online." },
  { href: "/lavori", t: "Lavori realizzati", d: "Foto e video dei teloni montati sui mezzi dei nostri clienti." },
];

export default function GuidaTeloniPage() {
  return (
    <main>
      <JsonLd data={faqPageSchema(FAQ_GUIDA)} />

      {/* hero */}
      <section className="border-b border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs path="/guida-teloni" />
          <SectionKicker label="Guida ai teloni" />
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.98] text-avorio md:text-5xl">
            Tipi di Teloni per Camion: Guida Completa
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-avorio/80">
            Quali tipi di teloni per camion esistono, di che materiale sono fatti, come si prendono le misure e quando
            conviene riparare invece di sostituire: quello che abbiamo imparato in tre generazioni di lavoro sul telo.
          </p>
        </div>
      </section>

      {/* body */}
      <section className="bg-ink-soft px-6 py-20 md:px-10">
        <div className="mx-auto flex max-w-3xl flex-col gap-14">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Cos&apos;è un telone (o toldo)
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              Il telone — chiamato anche &quot;toldo&quot; in alcune zone d&apos;Italia — è la copertura in PVC
              o tessuto tecnico che protegge il carico sui veicoli industriali: camion, semirimorchi, motrici.
              Non è solo protezione dagli agenti atmosferici, ma un elemento strutturale che deve resistere a
              tensioni, usura e movimentazione quotidiana del mezzo.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              I principali tipi di teloni
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              Tra le tipologie più diffuse c&apos;è il{" "}
              <Link href="/settori/teloni-automezzi" className={link}>
                telone laterale
              </Link>
              , che copre i lati del mezzo ed è spesso removibile o scorrevole per facilitare le operazioni di
              carico e scarico. A completarlo c&apos;è il telone tetto, la copertura superiore che garantisce la
              tenuta stagna del carico.
            </p>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">
              Sui mezzi centinati si usano teloni alla francese o a soffietto e cappotte ad archi, che si aprono per
              caricare di lato o dall&apos;alto; sul retro c&apos;è il telo posteriore, con chiusura a telo o a
              portellone. Per chi ha bisogno di proteggere al massimo la merce ci sono i teli fissi ad alta tenuta.
            </p>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">
              Oltre al trasporto su strada, lavoriamo{" "}
              <Link href="/settori/coperture-pvc" className={link}>
                coperture in PVC generiche
              </Link>
              , pensate per cantieristica, agricoltura e strutture temporanee, e{" "}
              <Link href="/settori/tensostrutture-industriali" className={link}>
                tensostrutture industriali
              </Link>
              , coperture di grandi dimensioni per capannoni e spazi industriali. Chi vuole invece trasformare
              il proprio mezzo in uno spazio pubblicitario mobile può orientarsi verso i{" "}
              <Link href="/settori/teloni-pubblicitari" className={link}>
                teloni pubblicitari
              </Link>
              , con stampa digitale ad alta definizione direttamente sul PVC.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Materiali e misure
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              Il PVC utilizzato varia per grammatura e resistenza a seconda dell&apos;uso — un telone da
              trasporto quotidiano richiede caratteristiche diverse da una copertura stagionale. Ogni telone
              viene realizzato su misura reale del mezzo, non su taglie standard, per garantire tenuta e
              durata.
            </p>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">
              Per un telo nuovo servono la lunghezza e l&apos;altezza del telo, la larghezza del mezzo, l&apos;altezza
              da terra e il numero di centine o piantoni; per il tetto anche il numero di travetti, per il retro il tipo
              di chiusura. Contano poi gli accessori: occhielli, cinghie, cricchetti, tenditori inox, carrucole di
              scorrimento e bande riflettenti, che fanno la differenza su come il telo resta in tensione.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Quanto dura un telone e come farlo durare di più
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              La durata di un telone dipende da quanto lavora il mezzo, dall&apos;esposizione a sole, pioggia e vento,
              dalla grammatura del PVC e dalla cura dei fissaggi. Un telo che non è su misura sbatte al vento e si
              consuma prima negli angoli; uno ben teso, con cuciture e saldature rinforzate dove lavora di più,
              regge meglio carico e scarico continui.
            </p>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">
              La regola pratica è intervenire subito: un piccolo strappo o un occhiello saltato, lasciati così,
              diventano in poco tempo un danno da telo nuovo.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Riparazione o sostituzione: come scegliere
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              Un telone danneggiato non sempre va sostituito interamente — spesso una{" "}
              <Link href="/riparazione-rapida" className={link}>
                riparazione rapida
              </Link>{" "}
              mirata su lacerazioni, cuciture o ganci risolve il problema a un costo molto inferiore.
            </p>
            <p className="mt-4 text-[17px] leading-[1.7] text-avorio/80">
              Quando invece il PVC è consumato su più punti, il danno è molto esteso o vuoi cambiare colore e grafica,
              conviene il telo nuovo. In questi casi ti diciamo prima di intervenire quale delle due strade ha senso.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Come richiedere il tuo telone su misura
            </h2>
            <p className="mt-5 text-[17px] leading-[1.7] text-avorio/80">
              Il modo più rapido è il nostro{" "}
              <Link href="/configuratore" className={link}>
                configuratore online
              </Link>
              , che ti guida passo passo nella scelta di mezzo, colore e misure. In alternativa puoi{" "}
              <Link href="/preventivo" className={link}>
                richiedere un preventivo
              </Link>{" "}
              descrivendo la tua esigenza, o{" "}
              <Link href="/contatti" className={link}>
                contattarci
              </Link>{" "}
              direttamente su WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/[0.06] bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto max-w-3xl">
          <SectionKicker label="Domande frequenti" />
          <h2 className="mb-8 font-display text-3xl font-bold uppercase leading-none text-avorio md:text-4xl">
            Teloni per camion: domande e risposte
          </h2>
          <Faq items={FAQ_GUIDA} />
        </div>
      </section>

      {/* potrebbe interessarti */}
      <section className="border-t border-white/[0.06] bg-ink-soft px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio">Potrebbe interessarti</h2>
          <ul className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {CORRELATI.map((c) => (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className="block h-full rounded-lg border border-avorio/[0.14] bg-navy p-5 no-underline transition-colors hover:border-primary/60"
                >
                  <span className="block font-display text-lg font-semibold uppercase tracking-[0.02em] text-avorio">{c.t}</span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-avorio/65">{c.d}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy px-6 py-20 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 rounded-lg border border-primary/25 bg-navy-black px-8 py-10 md:flex-row md:items-center md:px-12">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase leading-tight text-avorio md:text-3xl">
              Pronto a costruire il tuo telone?
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-avorio/75">
              Scegli mezzo, colore e misure con il configuratore, oppure raccontaci cosa ti serve per un
              preventivo su misura.
            </p>
          </div>
          <Link
            href="/configuratore"
            className="whitespace-nowrap rounded-full bg-primary px-7 py-4 font-display text-[15px] font-semibold uppercase tracking-[0.05em] text-white no-underline"
          >
            Configura il tuo telone
          </Link>
        </div>
      </section>
    </main>
  );
}
