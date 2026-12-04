# SEO-AUDIT — dirisoteloni1950.com

Audit fatto sull'HTML **server-side** di `next build && next start` (cioè quello che Google riceve prima
dell'esecuzione del JavaScript), con uno script che legge la sitemap e analizza ogni pagina.
Le sezioni "DOPO" sono in fondo, aggiornate a fine lavoro.

Legenda colonne: *Parole SSR* = parole di testo dentro `<main>` nell'HTML del server (senza script/SVG);
*Link in entrata* = quante altre pagine del sito linkano la URL (tra parentesi: quante la linkano dal
contenuto, fuori da header/footer).

## PRIMA — 4 dicembre 2026, `main` @ 4026fc0

| URL | HTTP | Title (car.) | Desc (car.) | Canonical | Robots | H1 | Parole SSR | Img senza alt | Link in entrata (pagine) | JSON-LD | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 200 | Teli per bilico e teloni per camion dal 1950 — Di Riso Teloni (61) | 152 | — | index | Teli per bilico completi e professionali — dal 1950 | 784 | 0 | 23 (2 nel testo) | Organization, LocalBusiness | 209 parole opacity:0 |
| /azienda | 200 | Azienda — Di Riso Teloni, dal 1950 e terza generazione · Di Riso Teloni (71) | 142 | /azienda | index | Tre generazioni di teli, una sola famiglia | 430 | 0 | 23 (0 nel testo) | Organization | title lungo |
| /settori | 200 | Settori di applicazione — teloni e coperture su misura · Di Riso Teloni (71) | 130 | /settori | index | Un telo su misura per ogni settore | 120 | 0 | 23 (7 nel testo) | — | title lungo; poco testo; 87 parole opacity:0 |
| /configuratore | 200 | Configuratore teloni per camion su misura — preventivo gratuito · Di Riso Teloni (80) | 140 | /configuratore | index | Configura il tuo telone | 124 | 0 | 23 (6 nel testo) | Service, BreadcrumbList | title lungo; poco testo |
| /riparazione-rapida | 200 | Riparazione rapida teloni per camion — prenotazione online · Di Riso Teloni (75) | 144 | /riparazione-rapida | index | Riparazione teloni per camion | 492 | 0 | 23 (2 nel testo) | Service, FAQPage | title lungo |
| /centri | 200 | Centri Autorizzati Italia Coperta — mappa e contatti · Di Riso Teloni (69) | 134 | /centri | index | Centri Autorizzati Italia Coperta | 107 | 0 | 23 (1 nel testo) | LocalBusiness, Service | title lungo; poco testo |
| /diventa-centro | 200 | Diventa Centro Autorizzato Italia Coperta — partner · Di Riso Teloni (68) | 131 | /diventa-centro | index | Diventa Centro Autorizzato Italia Coperta | 206 | 0 | 2 (2 nel testo) | — | title lungo; poco testo |
| /contatti | 200 | Contatti — Angri (SA), Area Nord – Lombardia, WhatsApp · Di Riso Teloni (71) | 144 | /contatti | index | Contatti | 103 | 0 | 1 (1 nel testo) | LocalBusiness | title lungo; poco testo |
| /preventivo | 200 | Richiedi un preventivo su misura — teloni e coperture · Di Riso Teloni (70) | 140 | /preventivo | index | Richiedi un preventivo su misura | 117 | 0 | 23 (8 nel testo) | — | title lungo; poco testo |
| /negozio/tenditore-cricchetto | 200 | Tenditore a cricchetto 9 m per camion — acquista online · Di Riso Teloni (72) | 138 | /negozio/tenditore-cricchetto | index | Tenditore a cricchetto standard | 67 | 0 | 23 (0 nel testo) | Product, BreadcrumbList | title lungo; poco testo |
| /guida-teloni | 200 | Tipi di Teloni per Camion: Guida Completa \| Di Riso Teloni (58) | 138 | /guida-teloni | index | Tipi di Teloni per Camion: Guida Completa | 301 | 0 | 23 (0 nel testo) | — | ok |
| /lavori | 200 | Lavori realizzati — teloni per camion e semirimorchi · Di Riso Teloni (69) | 125 | /lavori | index | I nostri teloni, su strada | 202 | 0 | 23 (1 nel testo) | BreadcrumbList | title lungo; poco testo |
| /recensioni | 200 | Recensioni clienti · Di Riso Teloni (35) | 148 | /recensioni | index | Recensioni clienti | 160 | 0 | 1 (1 nel testo) | — | poco testo |
| /settori/teloni-automezzi | 200 | Teloni per automezzi su misura — motrici, rimorchi, centinati · Di Riso Teloni (78) | 142 | /settori/teloni-automezzi | index | Teloni per automezzi: motrici, rimorchi e centinati | 342 | 0 | 3 (3 nel testo) | Service, BreadcrumbList | title lungo |
| /settori/tensostrutture-industriali | 200 | Tensostrutture industriali su misura in PVC — dal 1950 · Di Riso Teloni (71) | 131 | /settori/tensostrutture-industriali | index | Tensostrutture industriali su misura | 291 | 0 | 3 (3 nel testo) | Service, BreadcrumbList | title lungo; poco testo |
| /settori/coperture-pvc | 200 | Coperture in PVC su misura — teli tecnici di protezione · Di Riso Teloni (72) | 144 | /settori/coperture-pvc | index | Coperture in PVC su misura | 284 | 0 | 3 (3 nel testo) | Service, BreadcrumbList | title lungo; poco testo |
| /settori/teloni-pubblicitari | 200 | Teloni pubblicitari per camion — stampa digitale \| Dodi Branding · Di Riso Teloni (81) | 138 | /settori/teloni-pubblicitari | index | Teloni pubblicitari per mezzi (Dodi Branding) | 327 | 0 | 3 (3 nel testo) | Service, BreadcrumbList | title lungo |
| /settori/gazebo-pergole | 200 | Gazebo e pergole in telo su misura — coperture per esterni · Di Riso Teloni (75) | 143 | /settori/gazebo-pergole | index | Gazebo e pergole in telo | 296 | 0 | 1 (1 nel testo) | Service, BreadcrumbList | title lungo; poco testo |
| /settori/coperture-civili | 200 | Coperture civili in telo — piscine e terrazzi su misura · Di Riso Teloni (72) | 143 | /settori/coperture-civili | index | Coperture civili: piscine e terrazzi | 267 | 0 | 1 (1 nel testo) | Service, BreadcrumbList | title lungo; poco testo |
| /privacy | 200 | Privacy Policy · Di Riso Teloni (31) | 82 | /privacy | noindex, follow | Privacy Policy | 492 | 0 | 23 (0 nel testo) | — | desc 82c |
| /cookie-policy | 200 | Cookie Policy · Di Riso Teloni (30) | 77 | /cookie-policy | noindex, follow | Cookie Policy | 199 | 0 | 23 (1 nel testo) | — | desc 77c |
| /condizioni | 200 | Condizioni d'uso · Di Riso Teloni (33) | 58 | /condizioni | noindex, follow | Termini e Condizioni | 582 | 0 | 23 (0 nel testo) | — | desc 58c |
| /preferenze-cookie | 200 | Preferenze cookie · Di Riso Teloni (34) | 75 | /preferenze-cookie | noindex, follow | Preferenze cookie | 65 | 0 | 23 (0 nel testo) | — | desc 75c |
| /configuratore/conferma | 200 | Richiesta inviata — Configuratore · Di Riso Teloni (50) | 50 | /configuratore/conferma | noindex, nofollow |  | 1 | 0 | 0 (0 nel testo) | — | desc 50c; 0 H1 |


Altre verifiche: URL inesistente → **404** (corretto) · `/sitemap.xml` → 200 · `/robots.txt` → 200 ·
title duplicati: nessuno · description duplicate: nessuna · immagini senza `alt`: nessuna.

### Problemi trovati

**Indicizzazione (cause probabili dei "rilevata/scansionata, non indicizzata")**
- `/contatti` è linkata da **1 sola pagina** del sito (non è nel menu né nel footer). Per Google è una pagina
  quasi orfana: la scopre (dalla sitemap) ma non la ritiene importante → "rilevata, non indicizzata".
- `/diventa-centro` è linkata da 2 pagine, `/recensioni` da 1. `/settori/gazebo-pergole` e
  `/settori/coperture-civili` solo dall'indice `/settori`; `/settori/teloni-automezzi` (la pagina commerciale
  più importante) da appena 3 pagine.
- `/contatti` ha **103 parole** di testo, `/diventa-centro` 206, `/lavori` 202: contenuto sottile.
- In home **209 parole** e in `/settori` **87 parole** arrivano nell'HTML con `opacity:0` inline (animazioni
  Framer Motion `Reveal`/`Stagger`), senza alcun fallback per chi non esegue JS.

**Title e description**
- Il template `%s · Di Riso Teloni` aggiunge 17 caratteri: **19 title su 20 indicizzabili superano i 65
  caratteri** (fino a 81) e vengono troncati in SERP.
- Il title della home non inizia con il marchio ("Teli per bilico… — Di Riso Teloni"): per la ricerca
  "di riso teloni" (pos. media 4,8) è un segnale debole.
- Le description sono già sotto i 155 caratteri ma poche hanno un invito all'azione esplicito.

**Dati strutturati**
- `Organization`/`LocalBusiness` solo su home, azienda, centri, contatti (non nel layout); due nodi separati
  con `@id` diversi/assenti, nessun `WebSite`, nessun `sameAs`/`hasMap`.
- `BreadcrumbList` solo su configuratore, lavori, settori, negozio; **nessuna breadcrumb visibile** in pagina.
- Nessun `FAQPage` su `/guida-teloni` (e nessuna FAQ visibile), nessun `VideoObject` per i 2 video di
  `/lavori`, nessun `AboutPage`/`ContactPage`. Il `Product` non ha spedizione né politica di reso.

**robots / sitemap**
- `robots.txt` non esclude `/api/` né la pagina di conferma del configuratore; manca `host`.
- La sitemap mette `lastModified: new Date()` (ora della build) su tutte le 19 URL: per Google è rumore e
  smette di fidarsi del dato. Priorità tutte uguali (0,7/0,6), niente immagini né video.
- Le route sono elencate a mano in 3 posti diversi (sitemap, breadcrumb, metadata).

**Contenuti**
- Home: H1 "Teli per bilico completi e professionali" senza la keyword principale "teloni per camion".
- `/settori/teloni-automezzi`: 342 parole, nessuna FAQ. È la pagina su cui puntare per "teloni per camion"
  (oggi 13,5 di posizione media, seconda pagina).
- `/guida-teloni`: 301 parole, nessuna FAQ, nessun link verso lavori/riparazione nel blocco finale.

**Cose già a posto (verificate)**
- `metadataBase` con www, `<html lang="it">`, canonical assoluti con www su tutte le pagine.
- Redirect 301 non-www → www in `vercel.json`; 404 vera con pagina in italiano.
- Pagine legali `noindex, follow`; `/configuratore/conferma` `noindex, nofollow`.
- Open Graph/Twitter su tutte le pagine, immagini OG dedicate per i 6 settori.
- Hero 3D: il primo fotogramma è un `<img>` WebP leggero con `priority`; i 150 fotogrammi partono solo dopo
  scroll/tocco o 5 s dopo il `load`, quindi non competono con l'LCP.
- Font con `next/font` e `display: swap`; `LazyMotion` con `domAnimation` già attivo.
- Il problema dell'ordine DOM ≠ ordine visivo (CSS `order`) era nel vecchio `components/home/Hero.tsx`, che
  **non è più usato**: l'hero attuale (`HeroOverlay`) ha i nodi già nell'ordine visivo.

## Note sull'ambiente di verifica
Il sandbox non raggiunge Google Fonts: per la build locale è stato usato il mock ufficiale di Next
(`NEXT_FONT_GOOGLE_MOCKED_RESPONSES`) con gli stessi file Inter/Oswald presi da npm (`@fontsource`). Il codice
non cambia: su Vercel `next/font/google` funziona come sempre.
