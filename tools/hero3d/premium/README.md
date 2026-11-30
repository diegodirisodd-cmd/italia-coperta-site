# Hero 3D premium: render fotorealistico (strada A)

È la nuova sequenza dell'hero della home: 150 fotogrammi desktop (1920×1080) e 150 telefono (1080×1440). Il player del sito (`components/home/HeroSequence.tsx`) la legge già, in AVIF con riserva WebP.

## Cosa racconta
| Fotogrammi | Cosa succede | Didascalia del sito |
|---|---|---|
| 1–8 | bilico a tre quarti, telo raccolto sul davanti, carico visibile (il fotogramma 1 è il poster) | titolo hero |
| 8–54 | il telo scorre sulla guida fino al retro, il logo si compone | "Il telo che copre l'Italia" |
| 54–62 | il telo si assesta | |
| 64–104 | onda dei cricchetti dal davanti al retro: tre colpi di leva ciascuno, il telo si tende | "Dal 1950 · terza generazione" |
| 90–118 | macro sul cricchetto e sulle cuciture della cinghia | "Cuciti a mano" |
| 118–150 | la camera si allontana fino al tre quarti finale con il logo | pulsanti finali |

Camera continua, senza stacchi: lo controlla `uscita/camera.json` (movimento a schermo per fotogramma, voce "scatti"). Le inquadrature sono diverse per desktop (camion nei 2/3 destri, testi a sinistra) e per telefono (camion più grande, nei 2/3 bassi).

## Sul PC con la RTX: passo passo (Windows)
1. **Blender 5** da https://www.blender.org/download/ (installazione normale, nella cartella proposta).
2. **Scarica il repo** aggiornato (branch `claude/hero-3d-premium`): da GitHub Desktop "Fetch origin" e poi "Pull", oppure con *Code → Download ZIP* scompattato dove vuoi.
3. **Il modello**: copia il file del camion in `tools\hero3d\premium\modello\` (vedi `modello\LEGGIMI.txt`). Quella cartella non va su GitHub.
4. **Doppio clic su `tools\hero3d\premium\RENDERIZZA.bat`**. In ordine:
   - **preparazione** (5–10 minuti la prima volta):
     - scarica l'HDRI e Pillow (serve Internet);
     - importa il modello e costruisce le due scene;
     - fa 8 fotogrammi di prova per serie.
   - **controllo**: si aprono i provini e la cartella `uscita\ispezione`:
     - i colori dicono di che tipo è ogni pezzo; magenta vuol dire "non riconosciuto, lasciato com'era";
     - `ruoli.txt` elenca i pezzi e i marchi nascosti.

     Se va bene premi **S**. Se no chiudi, correggi `impostazioni.json` e rilancia.
   - **render** dei 300 fotogrammi: 30–60 minuti su una RTX 3070.
     - Se lo interrompi, rilancia: riparte da dove era.
     - Rilanciando senza aver cambiato nulla, la preparazione viene saltata.
   - **codifica**: AVIF + WebP + poster + manifest, poi si apre `uscita\anteprima.html` (scorri per vedere la sequenza).
   - **copia nel sito**, se rispondi **S**: i file vanno in `public\sequenze\hero`. A quel punto commit e push sul branch `claude/hero-3d-premium` (**mai su main**), oppure scrivi "fatto" a Claude.

### Se qualcosa non torna (impostazioni.json)
- Camion al contrario o sottosopra: imposta `"fronte"` o `"alto"`.
- Un pezzo col materiale sbagliato, o un marchio rimasto visibile: aggiungi una regola, per esempio `"regole": [["grill_badge", "nascondi"], ["body_main", "vernice"]]`. Il nome è quello scritto in `ruoli.txt`.
- Camion troppo piccolo o grande nei campi larghi: `"camera_distanza": 0.9` (più vicino) o `1.1` (più lontano).
- Colori, posizione del logo sul telo, sfondo scuro o chiaro: le chiavi hanno lo stesso nome.

## Asset: fonte e licenza
| Asset | Fonte | Licenza |
|---|---|---|
| Modello del camion | lo fornisce Diego (acquistato o suo) | deve permettere la pubblicazione dei render a uso commerciale; **non** si carica su GitHub (repo pubblico) |
| HDRI `studio_small_09` (riserve: `studio_small_08`, `photo_studio_loft_hall`, `brown_photostudio_02`) | Poly Haven, scaricato al primo avvio | CC0 1.0 (pubblico dominio) |
| Logo sul telo | `public/images/logo-diriso-teloni.svg` (ufficiale, tre stelle), rasterizzato in `assets/logo-telo.png` | marchio Di Riso Teloni |
| Telo, cinghie, cricchetti, carico, pavimento, battistrada, trama del PVC | generati dagli script (geometria e shader procedurali) | nostri, nessun file esterno |
| Pillow (codifica AVIF/WebP) | PyPI, installato in `.pydeps` | MIT-CMU (HPND) |

Nessun marchio di costruttori:
- i pezzi con nomi di marche, logo, badge o targhe vengono nascosti;
- il telo, le cinghie e i cricchetti del modello vengono sostituiti dai nostri;
- un marchio disegnato dentro una texture non si può riconoscere in automatico: va controllato nelle immagini d'ispezione.

## Struttura
- `pipeline.py`: le fasi `preparazione`, `render`, `codifica`.
- `hero/modello.py`: import di qualsiasi formato, unità, orientamento, ruoli dei pezzi, zona del telo.
- `hero/materiali.py`: materiali Cycles per ruolo, più PVC, cinghia, inox e carico.
- `hero/telo.py`: telo con pieghe vere (shape key da una funzione analitica), cinghie, cricchetti, palo, carico.
- `hero/cricchetto.py`: il cricchetto in acciaio, modellato per il macro.
- `hero/camera.py`: percorso continuo e controllo degli scatti.
- `hero/ambiente.py`:
  - HDRI per luce e riflessi; la camera vede invece il gradiente del sito;
  - pavimento con ombre di contatto e riflesso morbido;
  - softbox e impostazioni di Cycles (motion blur, denoise).
- `hero/codifica.py`:
  - dal PNG a 16 bit all'8 bit con dithering e grana leggera;
  - AVIF con sintesi della grana AV1 (niente banding sul gradiente) e WebP di riserva;
  - qualità scelta per stare nel budget, misura del banding.
- `test/modello_finto.py`, `test/provini.py`: collaudo senza il modello vero (`HERO3D_PROVA=1 python3 pipeline.py -- --fase preparazione`, con `pip install bpy==5.3.0`).

Budget della sequenza: AVIF ≈ 4,2 MB desktop e 2,5 MB telefono; WebP al massimo 5,7 e 3,0 MB, come oggi.
