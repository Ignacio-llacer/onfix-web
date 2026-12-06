import Link from "next/link";
import { Marcador } from "./Marcador";
import { horarioAgrupado, interpretarHorario } from "@/lib/horario";
import { sedes } from "@/lib/tarifario";
import { NAV_LEGAL, NAV_PRINCIPAL, SITIO } from "@/lib/sitio";

/** Pie minimalista: navegación, legales y el taller con su horario real. */
export function PiePagina() {
  const anio = new Date().getFullYear();

  return (
    <footer className="border-t border-filete">
      <div className="contenedor grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10 md:py-16">
        <div>
          <p className="display text-[1.75rem] tracking-[0.06em]">{SITIO.nombre}</p>
          <p className="rotulo mt-1">{SITIO.descriptor}</p>
          <p className="mt-5 max-w-[34ch] text-[0.9375rem] leading-relaxed text-gris">
            Servicio técnico de iPhone con taller propio en Granada.
            Reparamos y compramos iPhone.
          </p>
        </div>

        <nav aria-labelledby="pie-secciones">
          <h2 id="pie-secciones" className="rotulo">
            Secciones
          </h2>
          <ul className="mt-4 space-y-2.5">
            {NAV_PRINCIPAL.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-[0.9375rem] text-gris underline-offset-4 transition-colors hover:text-blanco hover:underline"
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pie-legal">
          <h2 id="pie-legal" className="rotulo">
            Información legal
          </h2>
          <ul className="mt-4 space-y-2.5">
            {NAV_LEGAL.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="text-[0.9375rem] text-gris underline-offset-4 transition-colors hover:text-blanco hover:underline"
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* las sedes activas, con el horario que sale del tarifario */}
      <div className="border-t border-filete">
        <div
          className={`contenedor grid gap-8 py-10 ${
            sedes.length > 1 ? "sm:grid-cols-2" : ""
          }`}
        >
          {sedes.map((sede) => {
            const bloques = horarioAgrupado(interpretarHorario(sede.horario));
            return (
              <div key={sede.slug} className={`sede-${sede.slug} px-4 py-3`}>
                <h2 className="display text-xl tracking-[0.05em]">
                  {sede.nombre}
                  <span
                    className={`marca-sede marca-sede-${sede.slug} ml-2 border border-borde-vivo px-1.5 py-0.5 align-middle font-sans text-[0.5625rem] font-semibold tracking-[0.16em] text-gris`}
                  >
                    tu taller
                  </span>
                </h2>
                {sede.direccion && (
                  <address className="mt-2 not-italic text-[0.875rem] text-gris">
                    {sede.direccion}
                  </address>
                )}
                {bloques[0] && (
                  <p className="cifra mt-1 text-[0.8125rem] text-gris">
                    {bloques[0].dias}: {bloques[0].horas}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-filete">
        <div className="contenedor flex flex-col gap-2 py-6 text-[0.75rem] text-gris md:flex-row md:items-center md:justify-between">
          <p>© {anio} {SITIO.nombre}. Taller en Granada.</p>
          <p>
            <Marcador>razón social y CIF</Marcador>
          </p>
        </div>
      </div>
    </footer>
  );
}
