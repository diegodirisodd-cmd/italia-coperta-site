import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/pages";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // API delle form e pagina di conferma del configuratore: niente da indicizzare.
      // Le pagine legali NON sono bloccate qui: hanno noindex in pagina, e Google
      // deve poterle scansionare per leggerlo.
      disallow: ["/api/", "/configuratore/conferma"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
