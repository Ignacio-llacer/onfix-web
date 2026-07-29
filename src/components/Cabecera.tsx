import Link from "next/link";
import { Navegacion } from "./Navegacion";
import { SITIO } from "@/lib/sitio";

/**
 * Cabecera. Componente de servidor: lo único interactivo es la navegación,
 * que va aparte.
 *
 * El logotipo es texto hasta que llegue el SVG de marca. La O del logotipo real
 * es un símbolo de encendido y no se dibuja a ojo desde un render.
 *
 * FASE 2: aquí entran el selector de sede y el botón de WhatsApp, que
 * necesitan sedes.json.
 */
export function Cabecera() {
  return (
    <header className="sticky top-0 z-50 border-b border-filete bg-lienzo/90 backdrop-blur-sm">
      <div className="contenedor flex h-16 items-center justify-between gap-6 md:h-20">
        <Link
          href="/"
          className="group -ml-1 flex items-baseline gap-2 rounded px-1 py-1"
        >
          <span className="text-[1.375rem] font-semibold tracking-[-0.03em] md:text-2xl">
            {SITIO.nombre}
          </span>
          <span className="hidden text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-tenue lg:block">
            {SITIO.descriptor}
          </span>
        </Link>

        <Navegacion />
      </div>
    </header>
  );
}
