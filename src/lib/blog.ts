/**
 * El blog: artículos en markdown dentro de content/blog.
 *
 * Sin CMS y sin base de datos. Un artículo es un archivo en el repositorio, así
 * que su historial es el historial de git y publicarlo es un commit. Es la misma
 * decisión que con los precios y por los mismos motivos.
 *
 * Dos dependencias, las dos de build y ninguna en el navegador:
 *   · gray-matter (75 kB) lee el frontmatter.
 *   · marked (465 kB) convierte el markdown a HTML.
 * Ambas se ejecutan al generar las páginas: el visitante recibe HTML.
 *
 * El nombre del archivo es el slug, y por tanto la URL: renombrarlo obliga a
 * montar la redirección del antiguo.
 */

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const DIRECTORIO = path.join(process.cwd(), "content", "blog");

export type Articulo = {
  slug: string;
  titulo: string;
  fecha: string;
  /** ISO, para <time datetime> y para el sitemap. */
  fechaIso: string;
  resumen: string | null;
  /** `madrid` / `granada` si el artículo va a intención local. */
  sede: string | null;
  /** Slug de reparación con la que enlazar, si aplica. */
  reparacion: string | null;
  borrador: boolean;
  html: string;
};

type Frontmatter = {
  titulo?: string;
  fecha?: string | Date;
  resumen?: string;
  sede?: string;
  reparacion?: string;
  borrador?: boolean;
};

function formatearFecha(iso: string): string {
  const f = new Date(iso);
  if (Number.isNaN(f.getTime())) return iso;
  return f.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function leerArchivo(nombre: string): Articulo | null {
  const slug = nombre.replace(/\.md$/, "");
  const crudo = fs.readFileSync(path.join(DIRECTORIO, nombre), "utf8");
  const { data, content } = matter(crudo);
  const meta = data as Frontmatter;

  // Sin título no hay artículo: es preferible saltárselo a publicar una página
  // con el encabezado vacío.
  if (!meta.titulo) return null;

  const fechaIso =
    meta.fecha instanceof Date
      ? meta.fecha.toISOString().slice(0, 10)
      : (meta.fecha ?? "");

  return {
    slug,
    titulo: meta.titulo,
    fecha: fechaIso ? formatearFecha(fechaIso) : "",
    fechaIso,
    resumen: meta.resumen ?? null,
    sede: meta.sede ?? null,
    reparacion: meta.reparacion ?? null,
    borrador: meta.borrador === true,
    html: marked.parse(content, { async: false }),
  };
}

/**
 * Los artículos publicados, del más reciente al más antiguo.
 *
 * Los borradores se quedan fuera en producción pero se ven con `npm run dev`,
 * para poder escribir sin publicar. Los archivos que empiezan por `_` se
 * ignoran siempre: sirven para plantillas y notas.
 */
export function articulos(): Articulo[] {
  if (!fs.existsSync(DIRECTORIO)) return [];

  const enDesarrollo = process.env.NODE_ENV !== "production";

  return fs
    .readdirSync(DIRECTORIO)
    .filter((n) => n.endsWith(".md") && !n.startsWith("_"))
    .map(leerArchivo)
    .filter((a): a is Articulo => a !== null)
    .filter((a) => enDesarrollo || !a.borrador)
    .sort((a, b) => b.fechaIso.localeCompare(a.fechaIso));
}

export function getArticulo(slug: string): Articulo | undefined {
  return articulos().find((a) => a.slug === slug);
}
