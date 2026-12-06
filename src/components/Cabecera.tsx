import Link from "next/link";
import { Navegacion } from "./Navegacion";
import { SelectorSede } from "./SelectorSede";
import { sedes, variasSedes } from "@/lib/tarifario";
import { SITIO } from "@/lib/sitio";
import { enlaceOtraMarca } from "@/lib/whatsapp";

/**
 * Cabecera. Componente de servidor: lo interactivo —la navegación y el
 * selector de sede— va aparte.
 *
 * El logotipo es texto en la display hasta que llegue el SVG de marca. La O
 * del logotipo real es un símbolo de encendido y no se dibuja a ojo desde un
 * render.
 */
export function Cabecera() {
  const opciones = sedes.map((s) => ({ slug: s.slug, nombre: s.nombre }));
  const whatsapp = sedes[0] ? enlaceOtraMarca(sedes[0], "iPhone") : null;

  return (
    <header className="sticky top-0 z-50 border-b border-filete bg-negro/85 backdrop-blur-[14px]">
      <div className="contenedor flex h-16 items-center justify-between gap-6 md:h-[4.75rem]">
        <Link href="/" className="flex items-baseline gap-2.5">
          <span className="display text-[1.75rem] tracking-[0.06em]">
            {SITIO.nombre}
          </span>
          <span className="rotulo hidden lg:block">
            {["iPhone", ...sedes.map((s) => s.nombre)].join(" · ")}
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <Navegacion sedes={opciones} />

          {variasSedes && (
            <div className="hidden md:block">
              <SelectorSede sedes={opciones} />
            </div>
          )}

          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="boton boton-linea hidden !px-4 !py-2.5 lg:inline-flex"
            >
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
