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

export function guardarSedePreferida(sede: SedeSlug): void {
  document.cookie = `${COOKIE_SEDE}=${sede}; path=/; max-age=${UN_ANIO}; SameSite=Lax`;
  // El resaltado lo hace el CSS a partir de este atributo: así cambiar de sede
  // no vuelve a renderizar ninguna tabla.
  document.documentElement.dataset.sede = sede;
}

/**
 * Script que se inyecta en el <head> y corre antes de pintar.
 *
 * Sin esto, quien tenga preferencia por Granada vería un instante sin resaltar
 * antes de hidratar. Es deliberadamente mínimo y no puede fallar de forma
 * ruidosa: si algo va mal, simplemente no se resalta ninguna sede, que es el
 * mismo estado que tiene un visitante nuevo.
 */
export const SCRIPT_SEDE = `try{var m=document.cookie.match(/(?:^|; )${COOKIE_SEDE}=(madrid|granada)/);if(m){document.documentElement.dataset.sede=m[1]}}catch(e){}`;
