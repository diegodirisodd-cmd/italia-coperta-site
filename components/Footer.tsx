import Link from "next/link";
import { AZIENDA, EMAIL, WHATSAPP_DISPLAY, waLink } from "@/lib/site";
import { CENTRI_ATTIVI, POLI } from "@/lib/centri";

export function Footer() {
  return (
    <footer className="border-t border-primary/20 bg-navy-black px-6 pb-28 pt-14 md:px-10 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="mb-4 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-diriso-teloni.svg"
              alt="Di Riso Teloni — Italia Coperta"
              width={1230}
              height={693}
              className="h-12 w-auto"
            />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-avorio/60">
            Teloni per camion dal 1950. Il telo che copre l&apos;Italia — e ti copre in tutta Italia.
          </p>
          <div className="mt-4 flex flex-col gap-1 text-sm">
            <a href={`mailto:${EMAIL}`} className="text-avorio/75 no-underline">
              {EMAIL}
            </a>
            <a href={waLink("Ciao Di Riso Teloni,")} target="_blank" rel="noopener noreferrer" className="text-primary-on-dark no-underline">
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
        <div>
          <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">I nostri {POLI}</span>
          <div className="flex flex-col text-sm leading-loose text-avorio/75">
            {CENTRI_ATTIVI.map((c) => (
              <Link key={c.id} href="/centri" className="no-underline">
                {c.citta} · {c.tipo.toLowerCase()}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">Servizi</span>
          <div className="text-sm leading-loose text-avorio/75">
            <Link href="/configuratore" className="no-underline">Teloni su misura</Link><br />
            <Link href="/configuratore" className="no-underline">Configuratore online</Link><br />
            <Link href="/lavori" className="no-underline">Lavori realizzati</Link><br />
            <Link href="/guida-teloni" className="no-underline">Guida ai teloni</Link><br />
            <Link href="/riparazione-rapida" className="no-underline">Riparazione rapida</Link><br />
            <Link href="/centri" className="no-underline">Centri autorizzati</Link><br />
            <Link href="/negozio/tenditore-cricchetto" className="no-underline">Accessori</Link>
          </div>
        </div>
      </div>
      {/* Informazioni legali / societarie */}
      <div className="mx-auto mt-9 max-w-6xl border-t border-avorio/10 pt-6 text-xs leading-relaxed text-avorio/55">
        <p>
          <span className="font-semibold text-avorio/70">{AZIENDA.ragioneSociale}</span>
        </p>
        <p className="mt-1">
          Sede legale: {AZIENDA.sedeLegale} · P.IVA / C.F. {AZIENDA.piva} · REA {AZIENDA.rea}
        </p>
        <p className="mt-1">
          PEC:{" "}
          <a href={`mailto:${AZIENDA.pec}`} className="text-avorio/60 no-underline hover:text-avorio">
            {AZIENDA.pec}
          </a>
        </p>
        <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Note legali">
          <Link href="/privacy" className="no-underline hover:text-avorio">Privacy Policy</Link>
          <Link href="/cookie-policy" className="no-underline hover:text-avorio">Cookie Policy</Link>
          <Link href="/condizioni" className="no-underline hover:text-avorio">Condizioni d&apos;uso</Link>
          <Link href="/preferenze-cookie" className="no-underline hover:text-avorio">Preferenze cookie</Link>
        </nav>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-avorio/10 pt-5 text-xs text-avorio/55">
        <span>© 1950–{new Date().getFullYear()} Di Riso Teloni · Terza generazione</span>
        <span className="uppercase tracking-[0.14em]">Italia Coperta</span>
      </div>
    </footer>
  );
}
