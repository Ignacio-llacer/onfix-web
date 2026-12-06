import type { MetadataRoute } from "next";
import { articulos } from "@/lib/blog";
import { SITIO } from "@/lib/sitio";
import { reparaciones, tienePrecioPublicado } from "@/lib/tarifario";

// Exportación estática: se genera una vez en el build, como el resto de la web.
export const dynamic = "force-static";

/**
 * Sitemap.
 *
 * Solo entra lo que es indexable. Una reparación sin ningún precio publicado va
 * con `noindex` (decisión D-21), así que **no** puede estar aquí: incluir en el
 * sitemap una URL que le pides a Google que no indexe es contradecirte, y
 * Search Console lo marca como error.
 *
 * Se rellena solo: cuando Luis publique un precio, esa landing deja de ser
 * noindex y aparece aquí en el siguiente build. Nadie tiene que mantener nada.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (ruta: string) => `${SITIO.url}${ruta}`;

  const fijas: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    { url: url("/reparar"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/vender-tu-iphone"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/contacto"), changeFrequency: "yearly", priority: 0.7 },
    { url: url("/sobre-nosotros"), changeFrequency: "yearly", priority: 0.5 },
    { url: url("/blog"), changeFrequency: "weekly", priority: 0.5 },
    { url: url("/terminos-garantia"), changeFrequency: "yearly", priority: 0.4 },
    { url: url("/aviso-legal"), changeFrequency: "yearly", priority: 0.1 },
    { url: url("/privacidad"), changeFrequency: "yearly", priority: 0.1 },
    { url: url("/cookies"), changeFrequency: "yearly", priority: 0.1 },
  ];

  const landings: MetadataRoute.Sitemap = reparaciones
    .filter((r) => tienePrecioPublicado(r.slug))
    .map((r) => ({
      url: url(`/reparar/${r.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

  const entradas: MetadataRoute.Sitemap = articulos()
    .filter((a) => !a.borrador)
    .map((a) => ({
      url: url(`/blog/${a.slug}`),
      lastModified: a.fechaIso || undefined,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    }));

  return [...fijas, ...landings, ...entradas];
}
