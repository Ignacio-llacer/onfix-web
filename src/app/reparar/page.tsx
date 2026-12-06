import type { Metadata } from "next";
import Link from "next/link";
import { BotonWhatsapp } from "@/components/BotonWhatsapp";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import {
  calidadesAplicables,
  condiciones,
  descripcionCalidad,
  etiquetaCalidad,
  formatearPrecio,
  precioDesde,
  reparacionesPorCategoria,
  sedes,
  textoGarantia,
  variasSedes,
} from "@/lib/tarifario";
import { CALIDADES, type Reparacion, type SedeSlug } from "@/lib/tipos";
import { enlaceOtraMarca } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Precios de reparación de iPhone",
  description:
    "Tarifario de reparación de iPhone por modelo y calidad de repuesto, " +
    "con el precio de nuestro taller de Granada.",
  alternates: { canonical: "/reparar" },
};

/**
 * El «precio desde» de una reparación en cada sede activa.
 *
 * Todas van siempre en el HTML: si solo se sirviera la sede preferida, las
 * demás no se indexarían nunca. La cookie solo resalta una. Hoy solo hay una
 * activa, Granada, y la caja ocupa una sola columna.
 */
function DesdePorSede({ reparacion }: { reparacion: Reparacion }) {
  return (
    <div
      className={`grid gap-px overflow-hidden rounded-md border border-filete bg-filete ${
        variasSedes ? "grid-cols-2 sm:w-72" : "grid-cols-1 sm:w-40"
      }`}
    >
      {sedes.map((sede) => {
        const desde = precioDesde(reparacion.slug, sede.slug as SedeSlug);
        return (
          <div
            key={sede.slug}
            className={`sede-${sede.slug} bg-celda px-3 py-2.5`}
          >
            <p className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-gris">
              {sede.nombre}{" "}
              <span
                className={`marca-sede marca-sede-${sede.slug} rounded bg-alzado px-1 py-0.5 text-[0.5625rem] tracking-normal text-gris`}
              >
                tu taller
              </span>
            </p>
            {desde !== null ? (
              <p className="mt-0.5">
                <span className="text-[0.75rem] text-gris">desde </span>
                <span className="cifra text-lg font-semibold">
                  {formatearPrecio(desde)}
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-[0.875rem] text-gris">A consultar</p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Reparar() {
  const grupos = reparacionesPorCategoria();
  // Para el aviso de «no es un iPhone» se usa el WhatsApp de la primera sede
  // activa.
  const otraMarca = sedes[0] ? enlaceOtraMarca(sedes[0], "dispositivo") : null;

  return (
    <>
      <CabeceraPagina
        titulo="Precios de reparación de iPhone"
        entradilla="Cada reparación con su precio, su plazo y la garantía de cada calidad de repuesto. Precios de nuestro taller de Granada."
      />

      {/* --------------------------------------------- calidades y garantía */}
      <section className="border-b border-filete bg-alzado">
        <div className="contenedor py-10">
          <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
            Las tres calidades de repuesto
          </h2>
          <dl className="mt-5 grid gap-6 md:grid-cols-3 md:gap-8">
            {CALIDADES.map((calidad) => {
              const garantia = textoGarantia(calidad);
              return (
                <div key={calidad}>
                  <dt className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-medium">{etiquetaCalidad(calidad)}</span>
                    {garantia && (
                      <span className="text-[0.8125rem] text-gris">
                        {garantia}
                      </span>
                    )}
                  </dt>
                  <dd className="mt-1.5 text-[0.9375rem] leading-relaxed text-gris">
                    {/* Los textos son los de la hoja Políticas del tarifario. */}
                    {descripcionCalidad(calidad)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------- las reparaciones */}
      <div className="contenedor py-14">
        {grupos.map((grupo) => (
          <section key={grupo.categoria} className="mb-14 last:mb-0">
            <h2 className="border-b-2 border-blanco pb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.14em]">
              {grupo.categoria}
            </h2>

            <ul>
              {grupo.reparaciones.map((reparacion) => {
                const calidades = calidadesAplicables(reparacion);
                return (
                  <li
                    key={reparacion.slug}
                    className="border-b border-filete py-6"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-h3">
                          <Link
                            href={`/reparar/${reparacion.slug}`}
                            className="rounded underline-offset-4 hover:underline"
                          >
                            {reparacion.nombre}
                          </Link>
                        </h3>
                        {reparacion.seo.resumen && (
                          <p className="prosa mt-2 text-[0.9375rem] leading-relaxed text-gris">
                            {reparacion.seo.resumen}
                          </p>
                        )}
                        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-gris">
                          {reparacion.tiempo && <span>{reparacion.tiempo}</span>}
                          <span aria-hidden="true">·</span>
                          <span>
                            {calidades.length === 1
                              ? `solo ${etiquetaCalidad(calidades[0]).toLowerCase()}`
                              : `${calidades.length} calidades`}
                          </span>
                        </p>
                      </div>

                      <DesdePorSede reparacion={reparacion} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* ------------------------------------------------- no es un iPhone */}
      <section className="border-y border-filete bg-alzado">
        <div className="contenedor flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div className="prosa">
            <h2 className="text-h3">¿No es un iPhone?</h2>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-gris">
              El tarifario cubre iPhone desde el X y el 11. Cualquier otra marca
              o dispositivo no está en la tabla, pero eso no significa que no lo
              veamos: cuéntanoslo y te decimos si tiene arreglo y cuánto cuesta.
            </p>
          </div>
          {otraMarca && (
            <BotonWhatsapp href={otraMarca}>Preguntar por WhatsApp</BotonWhatsapp>
          )}
        </div>
      </section>

      {/* ----------------------------------------------------- letra pequeña */}
      {condiciones.length > 0 && (
        <div className="contenedor py-12">
          <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
            Condiciones
          </h2>
          <ul className="prosa mt-4 space-y-2.5 text-[0.875rem] leading-relaxed text-gris">
            {condiciones.map((condicion) => (
              <li key={condicion} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-2.5 shrink-0 bg-borde-vivo"
                />
                <span>{condicion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
