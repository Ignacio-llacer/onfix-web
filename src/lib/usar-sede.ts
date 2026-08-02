"use client";

/**
 * La sede preferida, para los componentes que la necesitan en React.
 *
 * El resaltado de las columnas lo hace el CSS con `data-sede` y no pasa por
 * aquí: eso es deliberado, porque así cambiar de sede no vuelve a renderizar
 * ninguna tabla. Pero hay sitios donde la sede decide QUÉ número se enseña —el
 * precio que acompaña a cada calidad de repuesto—, y eso sí necesita estado.
 *
 * Devuelve null hasta que hidrata: en ese momento el servidor ya ha pintado la
 * primera sede, que es un valor válido y no un hueco.
 */

import { useEffect, useState } from "react";
import { EVENTO_SEDE, leerSedePreferida } from "./sede-cliente";
import type { SedeSlug } from "./tipos";

export function useSedePreferida(): SedeSlug | null {
  const [sede, setSede] = useState<SedeSlug | null>(null);

  useEffect(() => {
    setSede(leerSedePreferida());
    const alCambiar = (e: Event) => setSede((e as CustomEvent<SedeSlug>).detail);
    document.addEventListener(EVENTO_SEDE, alCambiar);
    return () => document.removeEventListener(EVENTO_SEDE, alCambiar);
  }, []);

  return sede;
}
