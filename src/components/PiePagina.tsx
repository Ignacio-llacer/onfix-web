import Link from "next/link";
import { Marcador } from "./Marcador";
import { NAV_LEGAL, NAV_PRINCIPAL, SITIO } from "@/lib/sitio";

/**
 * Pie de página. Bloque oscuro, como la pared de listones del local: cierra la
 * página y da peso al final del scroll.
 *
 * FASE 3: las dos sedes salen de sedes.json (dirección, horario, teléfono).
 * Hasta entonces van marcadas.
 */
export function PiePagina() {
  const anio = new Date().getFullYear();

  return (
    <footer className="bloque-oscuro mt-24">
      <div className="contenedor grid gap-12 py-14 md:grid-cols-[1.3fr_1fr_1fr] md:gap-8 md:py-16">
        {/* --------------------------------------------------------- marca */}
        <div>
          <p className="text-xl font-semibold tracking-[-0.03em]">
            {SITIO.nombre}
          </p>
          <p className="mt-1 text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-lienzo/45">
            {SITIO.descriptor}
          </p>
          <p className="prosa mt-5 text-[0.9375rem] leading-relaxed text-lienzo/65">
            Servicio técnico de iPhone con taller propio en Madrid y Granada.
            Reparamos y compramos iPhone.
          </p>
        </div>

        {/* ------------------------------------------------------ secciones */}
        <nav aria-labelledby="pie-secciones">
          <h2
            id="pie-secciones"
            className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-lienzo/45"
          >
            Secciones
          </h2>
          <ul className="mt-4 space-y-2.5">
            {NAV_PRINCIPAL.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-[0.9375rem] text-lienzo/75 underline-offset-4 hover:text-lienzo hover:underline"
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* --------------------------------------------------------- legal */}
        <nav aria-labelledby="pie-legal">
          <h2
            id="pie-legal"
            className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-lienzo/45"
          >
            Información legal
          </h2>
          <ul className="mt-4 space-y-2.5">
            {NAV_LEGAL.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-[0.9375rem] text-lienzo/75 underline-offset-4 hover:text-lienzo hover:underline"
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-lienzo/12">
        <div className="contenedor flex flex-col gap-2 py-6 text-[0.8125rem] text-lienzo/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {anio} {SITIO.nombre}. Talleres en Madrid y Granada.
          </p>
          <p>
            <Marcador>razón social y CIF para el pie</Marcador>
          </p>
        </div>
      </div>
    </footer>
  );
}
