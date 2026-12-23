import type { ConfiguratoreState } from "./types";

/** Chiave e formato della bozza del wizard nel browser: la usano il provider,
 *  il riepilogo e l'assistente AI (che la precompila). */
export const STORAGE_KEY = "italiacoperta.configuratore.v1";
export type Persisted = { savedAt: number; state: ConfiguratoreState };
