import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

// Exportación estática: se genera una vez en el build, como el resto de la web.
export const dynamic = "force-static";

/**
 * robots.txt.
 *
 * No hay nada que bloquear: la web no tiene panel, ni buscador interno, ni URLs
 * con parámetros que generen duplicados. Las páginas que no deben indexarse lo
 * dicen con su propia etiqueta `noindex`, que es más fiable que un Disallow —un
 * Disallow impide rastrear, y si no se rastrea no se lee el noindex.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITIO.url}/sitemap.xml`,
    host: SITIO.url,
  };
}
