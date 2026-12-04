# SEO-AUDIT — dirisoteloni1950.com

Audit fatto sull'HTML **server-side** di `next build && next start` (cioè quello che Google riceve prima
dell'esecuzione del JavaScript), con uno script che legge la sitemap e analizza ogni pagina.
Le sezioni "DOPO" sono in fondo.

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

## DOPO — 4 dicembre 2026, branch `claude/seo-indicizzazione`

| URL | HTTP | Title (car.) | Desc (car.) | Canonical | Robots | H1 | Parole SSR | Img senza alt | Link in entrata (pagine) | JSON-LD | Note |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 200 | Di Riso Teloni — Teloni per camion e teli per bilico dal 1950 (61) | 156 | — | index, follow | Teloni per camion e teli per bilico — dal 1950 | 787 | 0 | 23 (21 nel testo) | Organization,LocalBusiness, WebSite | 211 parole opacity:0 |
| /settori | 200 | Settori: teloni e coperture in PVC su misura \| Di Riso Teloni (61) | 149 | /settori | index, follow | Un telo su misura per ogni settore | 182 | 0 | 23 (7 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | poco testo; 89 parole opacity:0 |
| /configuratore | 200 | Configuratore online: preventivo telone camion \| Di Riso Teloni (63) | 154 | /configuratore | index, follow | Configura il tuo telone per camion | 270 | 0 | 23 (9 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | poco testo |
| /riparazione-rapida | 200 | Riparazione teloni camion: prenota online \| Di Riso Teloni (58) | 158 | /riparazione-rapida | index, follow | Riparazione teloni per camion | 493 | 0 | 23 (6 nel testo) | Organization,LocalBusiness, WebSite, Service, FAQPage, BreadcrumbList | ok |
| /preventivo | 200 | Preventivo teloni e coperture su misura \| Di Riso Teloni (56) | 150 | /preventivo | index, follow | Richiedi un preventivo su misura | 117 | 0 | 23 (10 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | poco testo |
| /contatti | 200 | Contatti e preventivi — Angri (SA), Lombardia \| Di Riso Teloni (62) | 156 | /contatti | index, follow | Contatti e preventivi teloni | 493 | 0 | 23 (4 nel testo) | Organization,LocalBusiness, WebSite, ContactPage, BreadcrumbList | ok |
| /lavori | 200 | Lavori realizzati: teloni per semirimorchi \| Di Riso Teloni (59) | 156 | /lavori | index, follow | I nostri teloni per camion, su strada | 375 | 0 | 23 (3 nel testo) | Organization,LocalBusiness, WebSite, VideoObject, VideoObject, BreadcrumbList | ok |
| /guida-teloni | 200 | Tipi di teloni per camion: guida completa \| Di Riso Teloni (58) | 151 | /guida-teloni | index, follow | Tipi di Teloni per Camion: Guida Completa | 897 | 0 | 23 (6 nel testo) | Organization,LocalBusiness, WebSite, FAQPage, BreadcrumbList | ok |
| /azienda | 200 | Chi siamo: teloni dal 1950, terza generazione \| Di Riso Teloni (62) | 153 | /azienda | index, follow | Tre generazioni di teli, una sola famiglia | 430 | 0 | 23 (0 nel testo) | Organization,LocalBusiness, WebSite, AboutPage, BreadcrumbList | ok |
| /centri | 200 | Centri montaggio teloni camion Italia Coperta \| Di Riso Teloni (62) | 153 | /centri | index, follow | Centri Autorizzati Italia Coperta | 210 | 0 | 23 (3 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | poco testo |
| /diventa-centro | 200 | Diventa centro autorizzato Italia Coperta \| Di Riso Teloni (58) | 157 | /diventa-centro | index, follow | Diventa Centro Autorizzato Italia Coperta | 366 | 0 | 23 (2 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | ok |
| /negozio/tenditore-cricchetto | 200 | Tenditore a cricchetto 9 m per camion \| Di Riso Teloni (54) | 154 | /negozio/tenditore-cricchetto | index, follow | Tenditore a cricchetto standard | 203 | 0 | 23 (1 nel testo) | Organization,LocalBusiness, WebSite, Product, BreadcrumbList | poco testo |
| /recensioni | 200 | Recensioni clienti sui nostri teloni \| Di Riso Teloni (53) | 149 | /recensioni | index, follow | Recensioni clienti | 160 | 0 | 23 (1 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | poco testo |
| /settori/teloni-automezzi | 200 | Teloni per camion su misura e teli centinati \| Di Riso Teloni (61) | 160 | /settori/teloni-automezzi | index, follow | Teloni per camion su misura: bilici, motrici, rimorchi e centinati | 1343 | 0 | 23 (11 nel testo) | Organization,LocalBusiness, WebSite, Service, FAQPage, BreadcrumbList | ok |
| /settori/tensostrutture-industriali | 200 | Teloni per tensostrutture e capannoni in PVC \| Di Riso Teloni (61) | 157 | /settori/tensostrutture-industriali | index, follow | Teloni per tensostrutture industriali su misura | 358 | 0 | 23 (8 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | ok |
| /settori/coperture-pvc | 200 | Teli in PVC su misura: coperture tecniche \| Di Riso Teloni (58) | 158 | /settori/coperture-pvc | index, follow | Teli in PVC su misura per coperture tecniche | 353 | 0 | 23 (8 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | ok |
| /settori/teloni-pubblicitari | 200 | Teloni pubblicitari per camion: stampa su PVC \| Di Riso Teloni (62) | 151 | /settori/teloni-pubblicitari | index, follow | Teloni pubblicitari per camion (Dodi Branding) | 389 | 0 | 23 (9 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | ok |
| /settori/gazebo-pergole | 200 | Teli per gazebo e pergole su misura \| Di Riso Teloni (52) | 151 | /settori/gazebo-pergole | index, follow | Teli per gazebo e pergole su misura | 364 | 0 | 23 (6 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | ok |
| /settori/coperture-civili | 200 | Teli per piscine e terrazzi su misura \| Di Riso Teloni (54) | 159 | /settori/coperture-civili | index, follow | Coperture civili: teli per piscine e terrazzi | 335 | 0 | 23 (6 nel testo) | Organization,LocalBusiness, WebSite, Service, BreadcrumbList | ok |
| /privacy | 200 | Privacy Policy \| Di Riso Teloni (31) | 82 | /privacy | noindex, follow | Privacy Policy | 493 | 0 | 23 (0 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | desc 82c |
| /cookie-policy | 200 | Cookie Policy \| Di Riso Teloni (30) | 77 | /cookie-policy | noindex, follow | Cookie Policy | 200 | 0 | 23 (1 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | desc 77c |
| /condizioni | 200 | Condizioni d'uso \| Di Riso Teloni (33) | 58 | /condizioni | noindex, follow | Termini e Condizioni | 583 | 0 | 23 (1 nel testo) | Organization,LocalBusiness, WebSite, BreadcrumbList | desc 58c |
| /preferenze-cookie | 200 | Preferenze cookie \| Di Riso Teloni (34) | 75 | /preferenze-cookie | noindex, follow | Preferenze cookie | 65 | 0 | 23 (0 nel testo) | Organization,LocalBusiness, WebSite | desc 75c |
| /configuratore/conferma | 200 | Richiesta inviata — Configuratore \| Di Riso Teloni (50) | 50 | /configuratore/conferma | noindex, nofollow |  | 1 | 0 | 0 (0 nel testo) | Organization,LocalBusiness, WebSite | desc 50c; 0 H1 |


Verifiche automatiche (script di validazione su `next start`, tutte superate):
- sitemap: 19 URL indicizzabili, tutte 200, canonical = `<loc>`, nessuna noindex; 25 immagini e 2 video
  dichiarati, tutte le risorse rispondono 200; `lastmod` per pagina in formato data;
- `robots.txt`: `Disallow: /api/` e `/configuratore/conferma`, `Host` e `Sitemap` con www;
- JSON-LD valido (JSON.parse) su ogni pagina e campi richiesti presenti: Organization+LocalBusiness e WebSite
  (19 pagine), BreadcrumbList (18, uguali alle breadcrumb visibili, tutti i link 200), Service (9),
  FAQPage (3, domande e risposte visibili in pagina), VideoObject (2), Product (1, con spedizione e reso),
  AboutPage, ContactPage; nessun `aggregateRating`/`review` sul LocalBusiness;
- pagine legali `noindex, follow` e fuori sitemap; URL inesistente → 404; pagine locali non pubblicate → 404;
- 1 solo H1 e 1 solo `<main>` per pagina; nessuna immagine senza `alt`.

### Lighthouse mobile — prima / dopo
Stessa macchina, `next start` locale, Lighthouse 12.8 con throttling simulato "mobile", **mediana di 3 run**
(tra parentesi i 3 punteggi Performance). Colonne: Performance | Accessibility | Best Practices | SEO | LCP |
CLS | TBT.

| Pagina | PRIMA (main 4026fc0) | DOPO |
|---|---|---|
| / | 89 · 100 · 100 · 100 · LCP 3,8 s · CLS 0 · TBT 40 ms (87/89/91) | 88 · 100 · 100 · 100 · LCP 3,8 s · CLS 0 · TBT 110 ms (86/88/88) |
| /settori/teloni-automezzi | 91 · 100 · 100 · 100 · LCP 3,4 s · CLS 0 (91/91/92) | 91 · 100 · 100 · 100 · LCP 3,6 s · CLS 0 (90/91/92) |
| /contatti | 92 · 100 · 100 · 100 · LCP 3,4 s · CLS 0 (91/92/95) | 93 · 100 · 100 · 100 · LCP 3,3 s · CLS 0 (92/93/93) |
| /lavori | 86 · 100 · 100 · 100 · LCP 4,2 s · CLS 0 (84/86/86) | 87 · 100 · 100 · 100 · LCP 4,1 s · CLS 0 (86/87/96) |
| /negozio/tenditore-cricchetto | 97 · 100 · 100 · 100 · LCP 2,6 s · CLS 0 (91/97/99) | 91 · 100 · 100 · 100 · LCP 3,5 s · CLS 0 (89/91/91) |

Lettura dei numeri:
- **SEO 100, Accessibility 100, Best Practices 100** su tutte e 5 le pagine, prima e dopo. CLS 0 ovunque.
- **Performance invariata entro la varianza** del test (±5 punti tra un run e l'altro sulla stessa pagina): le
  pagine sono più lunghe (teloni-automezzi da 342 a ~1.300 parole) senza peggiorare.
- Home e /lavori restano **sotto 90** sia prima sia dopo. Su /lavori l'LCP *osservato* è ~0,2 s (uguale
  all'FCP): i 4 s sono la stima del throttling simulato di Lighthouse su un LCP di testo. Sulla home l'LCP è il
  poster WebP dell'hero 3D (già `priority`); il margine residuo è nel JavaScript di Framer Motion
  dell'hero a scorrimento (vedi "Non fatto" nella PR).
- I poster dei 2 video di /lavori ora sono WebP (52 → 26 KB l'uno), segnalati da Lighthouse.
- I dati che contano per il ranking sono quelli reali degli utenti (Core Web Vitals in Search Console),
  non questi di laboratorio.

### Contrasto (Fase 9), calcolato sui colori del tema
- Chip attivo in `Prenotazione.tsx`: testo `#FF4D4D` su `primary/16` sopra `navy` → **5,36:1** (AA ✓). Era già
  stato corretto in `main` (prima era `text-primary` su `navy-deep`).
- Breadcrumb: link `#FF5A5A` su navy 6,32:1, su ink-soft 5,90:1; voce corrente `avorio/60` 6,16:1.

## Note sull'ambiente di verifica
Il sandbox non raggiunge Google Fonts: per la build locale è stato usato il mock ufficiale di Next
(`NEXT_FONT_GOOGLE_MOCKED_RESPONSES`) con gli stessi file Inter/Oswald presi da npm (`@fontsource`). Il codice
non cambia: su Vercel `next/font/google` funziona come sempre.
