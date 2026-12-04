/**
 * Builder dei dati strutturati (JSON-LD) condivisi dal sito.
 * Si renderizzano con <JsonLd data={...} /> (components/seo/JsonLd.tsx).
 *
 * Regole:
 * - Nessun dato inventato: ogni valore viene da lib/site.ts, lib/settori.ts,
 *   lib/lavori.ts, data/reviews.ts o dalle pagine legali. Dove un dato manca c'è
 *   un "TODO DIEGO" e il campo NON viene emesso.
 * - Niente aggregateRating/review autoreferenziali sul LocalBusiness: Google le
 *   ignora o le considera spam per le recensioni "self-serving".
 * - L'organizzazione ha un @id stabile (#organization): tutte le altre entità
 *   (WebSite, Service, Product, pagine) la richiamano per riferimento.
 */

import { AZIENDA, EMAIL, TEL_DISPLAY } from "@/lib/site";
import { googleReviewUrl } from "@/data/reviews";
import { SITE_URL, absoluteUrl, type Crumb } from "@/lib/seo/pages";

const TEL_E164 = `+${TEL_DISPLAY.replace(/\D/g, "")}`;
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
const orgRef = { "@id": ORG_ID };

/**
 * Profili ufficiali del marchio. Oggi nel codice c'è solo il profilo Google
 * (link recensioni).
 * TODO DIEGO: aggiungere qui i link reali di Facebook, Instagram, TikTok,
 * YouTube, LinkedIn e della scheda Google Business (URL maps.google / g.page).
 */
const SAME_AS: string[] = [googleReviewUrl];

const ADDRESS_ANGRI = {
  "@type": "PostalAddress",
  streetAddress: "Via dei Goti 183",
  addressLocality: "Angri",
  addressRegion: "SA",
  postalCode: "84012",
  addressCountry: "IT",
} as const;

/**
 * Organization + LocalBusiness in un unico nodo, presente in tutte le pagine
 * (dal layout). La sede con indirizzo è solo Angri: la Lombardia è un'area di
 * copertura senza sede fissa e compare solo nella description.
 *
 * TODO DIEGO: orari di apertura (openingHoursSpecification) e coordinate (geo)
 * non sono nel codice → campi non emessi. Le fasce "mattina 8–13 / pomeriggio
 * 14–18" di lib/riparazione.ts sono fasce di prenotazione, NON orari di sede.
 */
export function organizationNode() {
  return {
    "@type": ["Organization", "LocalBusiness"],
    "@id": ORG_ID,
    name: "Di Riso Teloni",
    alternateName: ["Italia Coperta", "DiRiso Teloni", "Di Riso Teloni 1950"],
    legalName: AZIENDA.ragioneSociale,
    description:
      "Teloni per camion e teli per bilico su misura dal 1950: produzione propria ad Angri (SA), rilievo misure e montaggio in tutta Italia, Area Nord – Lombardia con interventi presso il cliente. Terza generazione della famiglia Di Riso.",
    slogan: "Il telo che copre l'Italia",
    foundingDate: "1950",
    url: SITE_URL,
    logo: [
      { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
      `${SITE_URL}/images/logo-diriso-teloni.svg`,
    ],
    image: [
      `${SITE_URL}/images/home/bilico-diriso-strada.jpg`,
      `${SITE_URL}/images/hero-telone-rosso.jpg`,
    ],
    telephone: TEL_E164,
    email: EMAIL,
    vatID: `IT${AZIENDA.piva}`,
    address: ADDRESS_ANGRI,
    areaServed: { "@type": "Country", name: "Italia", identifier: "IT" },
    hasMap: googleReviewUrl,
    sameAs: SAME_AS,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: TEL_E164,
      email: EMAIL,
      areaServed: "IT",
      availableLanguage: "it",
    },
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: "Di Riso Teloni",
    alternateName: "Italia Coperta",
    inLanguage: "it-IT",
    publisher: orgRef,
  };
}

/** Grafo del layout: organizzazione + sito, su ogni pagina. */
export function siteGraph() {
  return { "@context": "https://schema.org", "@graph": [organizationNode(), websiteNode()] };
}

/** Pagina "Chi siamo" e pagina contatti: puntano all'organizzazione. */
export function aboutPageSchema(path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "it-IT",
    isPartOf: { "@id": WEBSITE_ID },
    about: orgRef,
    mainEntity: orgRef,
  };
}

export function contactPageSchema(path: string, name: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "it-IT",
    isPartOf: { "@id": WEBSITE_ID },
    about: orgRef,
    mainEntity: orgRef,
  };
}

export function serviceSchema(opts: {
  name: string;
  description: string;
  serviceType: string;
  path: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absoluteUrl(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: absoluteUrl(opts.path),
    ...(opts.image ? { image: `${SITE_URL}${opts.image}` } : {}),
    provider: orgRef,
    areaServed: { "@type": "Country", name: "Italia", identifier: "IT" },
  };
}

export function faqPageSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      // Le risposte possono contenere <strong>: in JSON-LD solo testo.
      acceptedAnswer: { "@type": "Answer", text: item.answer.replace(/<[^>]+>/g, "") },
    })),
  };
}

/** BreadcrumbList dalla catena di lib/seo/pages.ts (deve combaciare con quella visibile). */
export function breadcrumbSchema(trail: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function productSchema(opts: {
  name: string;
  description: string;
  path: string;
  images: string[];
  brand: string;
  material: string;
  color: string;
  price: number;
  shippingCost: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absoluteUrl(opts.path)}#product`,
    name: opts.name,
    description: opts.description,
    image: opts.images.map((src) => `${SITE_URL}${src}`),
    brand: { "@type": "Brand", name: opts.brand },
    material: opts.material,
    color: opts.color,
    url: absoluteUrl(opts.path),
    // TODO DIEGO: codice prodotto (sku) / GTIN-EAN se presente sulla confezione.
    offers: {
      "@type": "Offer",
      url: absoluteUrl(opts.path),
      price: opts.price.toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: orgRef,
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: opts.shippingCost.toFixed(2), currency: "EUR" },
        // TODO DIEGO: confermare che si spedisce solo in Italia e indicare i tempi
        // di preparazione/consegna (deliveryTime) — non sono nel codice.
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IT" },
      },
      // Dalle Condizioni d'uso (/condizioni, punto 4.3): recesso del consumatore
      // entro 14 giorni dal ricevimento, spese di restituzione a carico del
      // cliente, rimborso entro 14 giorni dal reso.
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IT",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
        merchantReturnLink: `${SITE_URL}/condizioni`,
      },
    },
  };
}

export function videoObjectSchema(opts: {
  name: string;
  description: string;
  thumbnail: string;
  contentUrl: string;
  uploadDate: string;
  durationSeconds: number;
  width: number;
  height: number;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: opts.name,
    description: opts.description,
    thumbnailUrl: `${SITE_URL}${opts.thumbnail}`,
    contentUrl: `${SITE_URL}${opts.contentUrl}`,
    uploadDate: opts.uploadDate,
    duration: `PT${Math.round(opts.durationSeconds)}S`,
    width: opts.width,
    height: opts.height,
    inLanguage: "it-IT",
    publisher: orgRef,
  };
}

export function jsonLdScriptProps(schema: unknown) {
  // JSON.stringify non neutralizza "<": un "</script>" nei dati chiuderebbe il
  // tag. Oggi lo schema è tutto statico, ma l'escape va messo prima che questi
  // dati diventino dinamici (S-13).
  return { __html: JSON.stringify(schema).replace(/</g, "\\u003c") };
}
