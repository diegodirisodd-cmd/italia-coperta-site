// Validazioni condivise fra client (wizard) e server (API): una sola regola.

/** Email plausibile: un solo "@", dominio con almeno un punto, niente spazi. */
export function emailValida(v: string): boolean {
  const s = v.trim();
  return s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
}

/** Telefono plausibile: cifre, spazi e separatori usuali, almeno 6 cifre. */
export function telefonoValido(v: string): boolean {
  const s = v.trim();
  return s.length <= 30 && /^[0-9+()./\s-]+$/.test(s) && s.replace(/\D/g, "").length >= 6;
}

/** Sigle automobilistiche delle province italiane (107 + le sigle della
 *  riforma sarda: CI, OG, OT, VS accanto a SU, per non rifiutare chi le usa). */
export const PROVINCE: { sigla: string; nome: string }[] = [
  ["AG", "Agrigento"], ["AL", "Alessandria"], ["AN", "Ancona"], ["AO", "Aosta"], ["AP", "Ascoli Piceno"],
  ["AQ", "L'Aquila"], ["AR", "Arezzo"], ["AT", "Asti"], ["AV", "Avellino"], ["BA", "Bari"],
  ["BG", "Bergamo"], ["BI", "Biella"], ["BL", "Belluno"], ["BN", "Benevento"], ["BO", "Bologna"],
  ["BR", "Brindisi"], ["BS", "Brescia"], ["BT", "Barletta-Andria-Trani"], ["BZ", "Bolzano"], ["CA", "Cagliari"],
  ["CB", "Campobasso"], ["CE", "Caserta"], ["CH", "Chieti"], ["CI", "Sulcis Iglesiente"], ["CL", "Caltanissetta"],
  ["CN", "Cuneo"], ["CO", "Como"], ["CR", "Cremona"], ["CS", "Cosenza"], ["CT", "Catania"],
  ["CZ", "Catanzaro"], ["EN", "Enna"], ["FC", "Forlì-Cesena"], ["FE", "Ferrara"], ["FG", "Foggia"],
  ["FI", "Firenze"], ["FM", "Fermo"], ["FR", "Frosinone"], ["GE", "Genova"], ["GO", "Gorizia"],
  ["GR", "Grosseto"], ["IM", "Imperia"], ["IS", "Isernia"], ["KR", "Crotone"], ["LC", "Lecco"],
  ["LE", "Lecce"], ["LI", "Livorno"], ["LO", "Lodi"], ["LT", "Latina"], ["LU", "Lucca"],
  ["MB", "Monza e Brianza"], ["MC", "Macerata"], ["ME", "Messina"], ["MI", "Milano"], ["MN", "Mantova"],
  ["MO", "Modena"], ["MS", "Massa-Carrara"], ["MT", "Matera"], ["NA", "Napoli"], ["NO", "Novara"],
  ["NU", "Nuoro"], ["OG", "Ogliastra"], ["OR", "Oristano"], ["OT", "Gallura Nord-Est Sardegna"], ["PA", "Palermo"],
  ["PC", "Piacenza"], ["PD", "Padova"], ["PE", "Pescara"], ["PG", "Perugia"], ["PI", "Pisa"],
  ["PN", "Pordenone"], ["PO", "Prato"], ["PR", "Parma"], ["PT", "Pistoia"], ["PU", "Pesaro e Urbino"],
  ["PV", "Pavia"], ["PZ", "Potenza"], ["RA", "Ravenna"], ["RC", "Reggio Calabria"], ["RE", "Reggio Emilia"],
  ["RG", "Ragusa"], ["RI", "Rieti"], ["RM", "Roma"], ["RN", "Rimini"], ["RO", "Rovigo"],
  ["SA", "Salerno"], ["SI", "Siena"], ["SO", "Sondrio"], ["SP", "La Spezia"], ["SR", "Siracusa"],
  ["SS", "Sassari"], ["SU", "Sud Sardegna"], ["SV", "Savona"], ["TA", "Taranto"], ["TE", "Teramo"],
  ["TN", "Trento"], ["TO", "Torino"], ["TP", "Trapani"], ["TR", "Terni"], ["TS", "Trieste"],
  ["TV", "Treviso"], ["UD", "Udine"], ["VA", "Varese"], ["VB", "Verbano-Cusio-Ossola"], ["VC", "Vercelli"],
  ["VE", "Venezia"], ["VI", "Vicenza"], ["VR", "Verona"], ["VS", "Medio Campidano"], ["VT", "Viterbo"],
  ["VV", "Vibo Valentia"],
].map(([sigla, nome]) => ({ sigla, nome }));

const SIGLE = new Set(PROVINCE.map((p) => p.sigla));

export function provinciaValida(v: string): boolean {
  return SIGLE.has(v.trim().toUpperCase());
}
