# Di Riso AI

Assistente AI del sito dirisoteloni1950.com. Risponde ai clienti, prepara la richiesta e la passa al configuratore già compilato.
**Non invia nulla da solo**: il cliente rivede, dà il consenso e invia.

## Accendere e spegnere

| `AI_ASSISTANT_ENABLED` | Effetto |
|---|---|
| vuoto | acceso solo sulle anteprime Vercel, spento in produzione |
| `1` | acceso anche in produzione |
| `0` | spento ovunque (interruttore d'emergenza) |

Dopo averla cambiata su Vercel serve un nuovo deploy: le pagine sono statiche.

## Prima di accenderlo in produzione

1. Upstash configurato in Production (`UPSTASH_REDIS_REST_URL` e `_TOKEN`, gli stessi del rate limit).
2. AI Gateway attivo e con credito sul team Vercel. L'accesso dal sito è automatico (OIDC), non serve una chiave.
3. Impostare anche un tetto di spesa su Vercel, AI Gateway → Budgets.
4. Far verificare al titolare del trattamento il paragrafo sull'assistente in `/privacy` (compare solo ad assistente acceso).
5. Merge della PR, `AI_ASSISTANT_ENABLED=1`, deploy, prova dal telefono.

**Tornare indietro:** `AI_ASSISTANT_ENABLED=0` e nuovo deploy, oppure "Instant Rollback" su Vercel. Non ci sono migrazioni di database da annullare.

## Come funziona

- `lib/ai/attivo.ts` interruttore; `modelli.ts` scelta del modello e prezzi; `spesa.ts` tetti di spesa e contatori.
- `conoscenza.ts` informazioni: vengono dai testi e dai dati già pubblicati sul sito. `ricerca.ts` le cerca.
- `prompt.ts` istruzioni; `strumenti.ts` ciò che può fare: cercare informazioni, preparare la scheda, mostrare pulsanti.
- `messaggi.ts` ripulisce ciò che arriva dal browser.

**Modelli:** Haiku per le domande semplici, Sonnet per quelle articolate, Sonnet anche per le foto. Si cambiano con `AI_MODEL_*`.

**Protezioni:** solo richieste dal sito stesso, 20 messaggi ogni 10 minuti e 120 al giorno per IP, tetto giornaliero e mensile (3 e 40 dollari se non si cambia). In produzione, se il contatore di spesa non risponde, l'assistente va in pausa. I link li mette il codice, mai il modello.

**Contatori** (Redis, hash `<prefisso>:uso:AAAA-MM-GG`): messaggi, conversazioni, schede preparate, costo. Il testo delle chat non viene salvato.

## Prove

`npm run test:ai` controlla il codice senza spendere nulla.

`/api/ai/prova` su un'anteprima Vercel fa domande fisse al modello vero e mostra risposta, strumenti usati, tempi e costo. In produzione non esiste.

## Non ancora fatto

Voce, pannello amministrativo, preventivatore con listino.
