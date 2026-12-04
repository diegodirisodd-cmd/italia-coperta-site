import Link from "next/link";
import { AZIENDA, EMAIL, WHATSAPP_DISPLAY, waLink } from "@/lib/site";
import { POLI } from "@/lib/centri";
import { SETTORI } from "@/lib/settori";

export function Footer() {
  return (
    <footer className="border-t border-primary/20 bg-navy-black px-6 pb-28 pt-14 md:px-10 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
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
        <FooterCol title="Settori">
          {SETTORI.map((s) => (
            <FooterLink key={s.slug} href={`/settori/${s.slug}`}>
              {s.cardTitle}
            </FooterLink>
          ))}
        </FooterCol>
        <FooterCol title="Servizi">
          <FooterLink href="/configuratore">Configuratore online</FooterLink>
          <FooterLink href="/preventivo">Richiedi un preventivo</FooterLink>
          <FooterLink href="/riparazione-rapida">Riparazione teloni</FooterLink>
          <FooterLink href="/guida-teloni">Guida ai teloni</FooterLink>
          <FooterLink href="/negozio/tenditore-cricchetto">Accessori: tenditore a cricchetto</FooterLink>
        </FooterCol>
        <FooterCol title="Di Riso Teloni">
          <FooterLink href="/azienda">Chi siamo</FooterLink>
          <FooterLink href="/lavori">Lavori realizzati</FooterLink>
          <FooterLink href="/recensioni">Recensioni</FooterLink>
          <FooterLink href="/centri">Centri autorizzati ({POLI})</FooterLink>
          <FooterLink href="/diventa-centro">Diventa centro</FooterLink>
          <FooterLink href="/contatti">Contatti</FooterLink>
        </FooterCol>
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

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title}>
      <span className="mb-4 block text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-on-dark">{title}</span>
      <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-avorio/75">{children}</ul>
    </nav>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="no-underline hover:text-avorio">
        {children}
      </Link>
    </li>
  );
}
