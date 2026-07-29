import Link from "next/link";
import { Navegacion } from "./Navegacion";
import { SelectorSede } from "./SelectorSede";
import { sedes } from "@/lib/tarifario";
import { SITIO } from "@/lib/sitio";

/**
 * Cabecera. Componente de servidor: lo interactivo son la navegación y el
 * selector de sede, que van aparte.
 *
 * El logotipo es texto hasta que llegue el SVG de marca. La O del logotipo real
 * es un símbolo de encendido y no se dibuja a ojo desde un render.
 */
export function Cabecera() {
  // A los componentes de cliente solo les llega lo que necesitan pintar, no la
  // sede entera: el número de WhatsApp no tiene nada que hacer en la cabecera.
  const opciones = sedes.map((s) => ({ slug: s.slug, nombre: s.nombre }));

  return (
    <header className="sticky top-0 z-50 border-b border-filete bg-lienzo/90 backdrop-blur-sm">
      <div className="contenedor flex h-16 items-center justify-between gap-6 md:h-20">
        <Link
          href="/"
          className="-ml-1 flex items-baseline gap-2 rounded px-1 py-1"
        >
          <span className="text-[1.375rem] font-semibold tracking-[-0.03em] md:text-2xl">
            {SITIO.nombre}
          </span>
          <span className="hidden text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-tenue lg:block">
            {SITIO.descriptor}
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <Navegacion sedes={opciones} />
          {/* En móvil el selector vive dentro del menú, donde hay sitio. */}
          <div className="hidden md:block">
            <SelectorSede sedes={opciones} />
          </div>
        </div>
      </div>
    </header>
  );
}
