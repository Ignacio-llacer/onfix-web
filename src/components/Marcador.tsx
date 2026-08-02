/**
 * Marcador de dato que falta.
 *
 * Existe para no inventar nunca un dato de credibilidad —años de experiencia,
 * número de reparaciones, valoraciones, maquinaria— ni un precio. Si un texto
 * necesita un dato que no tenemos, va un marcador visible en su sitio.
 *
 * Se ve a la legua a propósito: es más fácil olvidarse de rellenarlo que de
 * quitarlo, así que tiene que molestar.
 *
 * Antes de lanzar:  grep -rn "PENDIENTE" src/
 */
export function Marcador({ children }: { children: React.ReactNode }) {
  return (
    <mark className="mx-0.5 inline-block border border-dashed border-borde-vivo bg-alzado px-1.5 py-0.5 align-baseline font-mono text-[0.75em] leading-tight text-gris">
      [PENDIENTE: {children}]
    </mark>
  );
}
