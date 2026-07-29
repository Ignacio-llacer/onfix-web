/**
 * Marcador de dato que falta.
 *
 * Existe para no inventar nunca un dato de credibilidad —años de experiencia,
 * número de reparaciones, valoraciones, maquinaria— ni un precio. Si un texto
 * necesita un dato que no tenemos, va un marcador visible en su sitio.
 *
 * Se ve a la legua a propósito: es más fácil olvidarse de rellenarlo que de
 * quitarlo, así que tiene que doler mirarlo.
 *
 * Antes de lanzar:  npx grep -r "PENDIENTE" src/
 */
export function Marcador({ children }: { children: React.ReactNode }) {
  return (
    <mark className="mx-0.5 inline-block rounded border border-dashed border-acento bg-acento-fondo px-1.5 py-0.5 align-baseline font-mono text-[0.8125em] leading-tight text-acento-texto">
      [PENDIENTE: {children}]
    </mark>
  );
}
