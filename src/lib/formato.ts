/**
 * Formateo de precios.
 *
 * Módulo puro, sin importar ningún JSON: lo usan tanto el servidor como los
 * componentes de cliente. Si esto importara del tarifario, las 226 kB de
 * tarifas.json acabarían en el bundle del navegador.
 */

const formatoEuro = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 159 → «159 €» */
export function formatearPrecio(euros: number): string {
  return formatoEuro.format(euros);
}
