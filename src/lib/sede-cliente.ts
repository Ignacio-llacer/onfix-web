/**
 * La preferencia de sede en el navegador.
 *
 * Guarda solo el slug: `madrid` o `granada`. No identifica a nadie y no sirve
 * para seguir a nadie — está declarada en /cookies como cookie funcional.
 *
 * Los precios NO se guardan aquí: vienen de los JSON del tarifario. Lo único
 * que decide esta cookie es qué columna se resalta, porque el HTML lleva
 * siempre las dos sedes para que las dos se indexen.
 *
 * Se lee en cliente a propósito. Leerla con cookies() en un componente de
 * servidor convertiría todas las rutas en dinámicas y se perdería la
 * generación estática.
 */

import type { SedeSlug } from "./tipos";

export const COOKIE_SEDE = "onfix_sede";
const UN_ANIO = 60 * 60 * 24 * 365;

export function leerSedePreferida(): SedeSlug | null {
  if (typeof document === "undefined") return null;
  const encontrada = document.cookie.match(
    new RegExp(`(?:^|; )${COOKIE_SEDE}=(madrid|granada)`)
  );
  return encontrada ? (encontrada[1] as SedeSlug) : null;
}

/**
 * En una misma página puede haber más de un selector de sede —el de la
 * cabecera y el que va junto a los precios—, y cada uno tiene su propio
 * estado. Sin esto, al pulsar uno el otro se quedaría marcando la sede
 * anterior. Un evento en el documento los mantiene a la par.
 */
export const EVENTO_SEDE = "onfix:sede";

export function guardarSedePreferida(sede: SedeSlug): void {
  document.cookie = `${COOKIE_SEDE}=${sede}; path=/; max-age=${UN_ANIO}; SameSite=Lax`;
  // El resaltado lo hace el CSS a partir de este atributo: así cambiar de sede
  // no vuelve a renderizar ninguna tabla.
  document.documentElement.dataset.sede = sede;
  document.dispatchEvent(new CustomEvent<SedeSlug>(EVENTO_SEDE, { detail: sede }));
}

/**
 * Script que se inyecta en el <head> y corre antes de pintar. Hace dos cosas.
 *
 * 1. Aplica la sede preferida. Sin esto, quien prefiera Granada vería un
 *    instante sin resaltar antes de hidratar.
 *
 * 2. Marca `data-js` en el <html>. Las animaciones de entrada arrancan en
 *    opacidad cero y las enciende JavaScript; si el JavaScript no llega a
 *    ejecutarse, ese contenido se quedaría invisible para siempre. Con esta
 *    marca, el estado oculto solo se aplica cuando hay JavaScript: sin él la
 *    página se ve entera, sin animación.
 *
 * Es deliberadamente mínimo y no puede fallar de forma ruidosa.
 */
export const SCRIPT_JS = `document.documentElement.dataset.js="1";`;

/**
 * La parte que aplica la sede preferida. Solo se inyecta si hay más de una
 * sede activa: con una sola no hay nada que resaltar, y una cookie que quedara
 * de antes marcaría «tu taller» sin que nadie lo haya elegido.
 */
export const SCRIPT_SEDE = `try{var m=document.cookie.match(/(?:^|; )${COOKIE_SEDE}=(madrid|granada)/);if(m){document.documentElement.dataset.sede=m[1]}}catch(e){}`;
