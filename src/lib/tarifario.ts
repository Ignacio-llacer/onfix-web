/**
 * Acceso a los datos del tarifario.
 *
 * Todo sale de los JSON de src/data, importados directamente: no hay base de
 * datos, ni CMS, ni una sola petición de red para servir un precio. Los JSON se
 * regeneran con `npm run tarifario` desde el Google Sheets.
 *
 * Dos reglas que este archivo respeta y que no hay que romper en los
 * componentes:
 *
 *   1. `publicable[sede]` se consume tal cual. Ya combina visibilidad, tener
 *      al menos un precio en esa sede y que el modelo esté activo.
 *   2. Las sedes son independientes. Ninguna función deriva el precio de una
 *      sede del de otra, y todas reciben la sede como argumento — nunca hay una
 *      sede por defecto escondida. Hoy solo hay una activa (Granada); Madrid
 *      sigue en el Sheets marcada como inactiva y no se muestra en ningún sitio.
 */

import modelosJson from "@/data/modelos.json";
import politicasJson from "@/data/politicas.json";
import reparacionesJson from "@/data/reparaciones.json";
import sedesJson from "@/data/sedes.json";
import tarifasJson from "@/data/tarifas.json";
import {
  CALIDADES,
  type Calidad,
  type Modelo,
  type Politicas,
  type Reparacion,
  type Sede,
  type SedeSlug,
  type Tarifa,
} from "./tipos";

const tarifas = tarifasJson as Tarifa[];
const politicas = politicasJson as Politicas;

/** Los 29 modelos activos, del más nuevo al más antiguo. */
export const modelos: Modelo[] = (modelosJson as Modelo[])
  .filter((m) => m.activo)
  .slice()
  .reverse();

export const reparaciones = reparacionesJson as Reparacion[];

export const sedes: Sede[] = (sedesJson as Sede[]).filter((s) => s.activa);

/**
 * ¿Hay más de un taller activo? Hoy no: OnFix es solo Granada, y Madrid queda
 * en el Sheets como sede inactiva. Con una sola sede no hay nada que elegir:
 * ni selector, ni cookie, ni columnas por sede. Si algún día se reactiva una
 * segunda, todo eso vuelve solo.
 */
export const variasSedes = sedes.length > 1;

export const condiciones = politicas.condiciones;

// -------------------------------------------------------------- catálogo

export function getReparacion(slug: string): Reparacion | undefined {
  return reparaciones.find((r) => r.slug === slug);
}

export function getSede(slug: SedeSlug): Sede | undefined {
  return sedes.find((s) => s.slug === slug);
}

/**
 * Las reparaciones agrupadas por categoría, en el orden en que aparecen en el
 * Sheets: ese orden es una decisión editorial (pantalla y batería primero) y se
 * respeta en lugar de ordenar alfabéticamente.
 */
export function reparacionesPorCategoria(): { categoria: string; reparaciones: Reparacion[] }[] {
  const grupos: { categoria: string; reparaciones: Reparacion[] }[] = [];
  for (const r of reparaciones) {
    const categoria = r.categoria ?? "Otras";
    const grupo = grupos.find((g) => g.categoria === categoria);
    if (grupo) grupo.reparaciones.push(r);
    else grupos.push({ categoria, reparaciones: [r] });
  }
  return grupos;
}

/** Las calidades que existen para esta reparación, en orden de gama. */
export function calidadesAplicables(reparacion: Reparacion): Calidad[] {
  return CALIDADES.filter((c) => reparacion.aplica[c]);
}

// --------------------------------------------------------------- tarifas

export function tarifasDe(reparacionSlug: string): Tarifa[] {
  return tarifas.filter((t) => t.reparacion === reparacionSlug);
}

export function getTarifa(modeloSlug: string, reparacionSlug: string): Tarifa | undefined {
  return tarifas.find((t) => t.modelo === modeloSlug && t.reparacion === reparacionSlug);
}

/** Los precios no nulos de una tarifa en una sede. */
function preciosDe(tarifa: Tarifa, sede: SedeSlug): number[] {
  return CALIDADES.map((c) => tarifa.precios[sede][c]).filter(
    (p): p is number => p !== null
  );
}

/**
 * El «precio desde» de una reparación en una sede: el más bajo de todas sus
 * tarifas publicables ahí.
 *
 * El Sheets tiene columnas «Desde Madrid» y «Desde Granada», pero el exportador
 * no las lee: se calcula aquí para que no haya dos versiones del mismo número.
 * Y se calcula filtrando por `publicable`, no reproduciendo su lógica.
 *
 * Devuelve null si esa reparación no tiene ningún precio publicado en esa sede.
 */
export function precioDesde(reparacionSlug: string, sede: SedeSlug): number | null {
  const precios = tarifasDe(reparacionSlug)
    .filter((t) => t.publicable[sede])
    .flatMap((t) => preciosDe(t, sede));
  return precios.length ? Math.min(...precios) : null;
}

/** ¿Hay algún precio publicado de esta reparación, en cualquier sede? */
export function tienePrecioPublicado(reparacionSlug: string): boolean {
  return tarifasDe(reparacionSlug).some((t) => sedes.some((s) => t.publicable[s.slug as SedeSlug]));
}

/** ¿Y de este modelo concreto, en cualquier sede? */
export function modeloTienePrecio(modeloSlug: string, reparacionSlug: string): boolean {
  const t = getTarifa(modeloSlug, reparacionSlug);
  return !!t && sedes.some((s) => t.publicable[s.slug as SedeSlug]);
}

/**
 * Los modelos con precio publicado para una reparación, en el orden del
 * catálogo. Es lo que se pinta en la tabla completa de la landing.
 */
export function modelosConPrecio(reparacionSlug: string): Modelo[] {
  return modelos.filter((m) => modeloTienePrecio(m.slug, reparacionSlug));
}

// -------------------------------------------------------------- garantía

export function garantiaMeses(calidad: Calidad): number | null {
  return politicas.calidades.find((c) => c.calidad === calidad)?.garantiaMeses ?? null;
}

export function descripcionCalidad(calidad: Calidad): string | null {
  return politicas.calidades.find((c) => c.calidad === calidad)?.descripcion ?? null;
}

/** «Original», «Compatible premium», «Compatible económica». */
export function etiquetaCalidad(calidad: Calidad): string {
  const desdePoliticas = politicas.calidades.find((c) => c.calidad === calidad)?.etiqueta;
  if (desdePoliticas) return desdePoliticas;
  // Respaldo por si la hoja Políticas se queda a medias: mejor una etiqueta
  // razonable que un hueco vacío en la tabla de precios.
  return { original: "Original", premium: "Compatible premium", economica: "Compatible económica" }[
    calidad
  ];
}

/**
 * Etiqueta corta para cabeceras de tabla: «Original», «Premium», «Económica».
 * En una tabla de seis columnas, repetir «Compatible» tres veces no aporta nada
 * y roba el ancho que necesitan los precios.
 */
export function etiquetaCorta(calidad: Calidad): string {
  return { original: "Original", premium: "Premium", economica: "Económica" }[calidad];
}

/** «1 año» / «6 meses». Para cuando la etiqueta ya dice «Garantía». */
export function garantiaCorta(calidad: Calidad): string | null {
  const meses = garantiaMeses(calidad);
  if (meses === null) return null;
  if (meses === 12) return "1 año";
  if (meses % 12 === 0) return `${meses / 12} años`;
  return `${meses} meses`;
}

/** «1 año de garantía». Para cuando va suelto en una frase. */
export function textoGarantia(calidad: Calidad): string | null {
  const corta = garantiaCorta(calidad);
  return corta ? `${corta} de garantía` : null;
}

// ------------------------------------------------------------- formateo
// Vive en formato.ts, que es puro, para que los componentes de cliente puedan
// formatear un precio sin importar este archivo y arrastrarse tarifas.json.
export { formatearPrecio } from "./formato";
