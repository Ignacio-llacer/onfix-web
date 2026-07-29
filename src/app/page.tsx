import Link from "next/link";
import { BotonWhatsapp } from "@/components/BotonWhatsapp";
import { Marcador } from "@/components/Marcador";
import { horarioAgrupado, interpretarHorario } from "@/lib/horario";
import {
  formatearPrecio,
  precioDesde,
  reparaciones,
  sedes,
  textoGarantia,
} from "@/lib/tarifario";
import type { SedeSlug } from "@/lib/tipos";
import { enlaceOtraMarca } from "@/lib/whatsapp";

/* La home hereda title.default del layout: no define título propio. */

/** Las reparaciones que abren el listado del Sheets: pantalla y batería. */
const DESTACADAS = ["pantalla-completa", "bateria", "puerto-carga", "tapa-trasera"];

export default function Inicio() {
  const destacadas = DESTACADAS.map((slug) =>
    reparaciones.find((r) => r.slug === slug)
  ).filter((r): r is NonNullable<typeof r> => r !== undefined);

  const otraMarca = sedes[0] ? enlaceOtraMarca(sedes[0], "dispositivo") : null;

  return (
    <>
      {/* -------------------------------------------------------------- hero */}
      <section className="border-b border-filete">
        <div className="contenedor py-16 md:py-24">
          <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-acento-texto">
            Talleres propios en Madrid y Granada
          </p>
          <h1 className="mt-5 max-w-3xl text-h1">
            Reparamos tu iPhone con el precio por delante.
          </h1>
          <p className="prosa mt-6 text-lg leading-relaxed text-apagado">
            Eliges modelo, reparación y calidad de repuesto, y ves lo que cuesta
            antes de escribirnos. Sin «consultar precio» y sin sorpresas en el
            mostrador.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/reparar"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-tinta px-6 py-3.5 font-medium text-lienzo transition-opacity hover:opacity-90"
            >
              Ver precios de reparación
            </Link>
            <Link
              href="/vender-tu-iphone"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-filete-fuerte px-6 py-3.5 font-medium transition-colors hover:border-tinta"
            >
              Vender tu iPhone
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- las dos garantías */}
      <section className="border-b border-filete bg-hundido">
        <div className="contenedor grid gap-8 py-10 sm:grid-cols-3">
          {[
            {
              titulo: "Diagnóstico gratuito",
              texto:
                "Lo miramos y te decimos qué tiene. Si decides no repararlo, no pagas nada.",
            },
            {
              titulo: "Precio publicado",
              texto:
                "Por modelo y calidad de repuesto, y distinto en cada taller porque de verdad lo es.",
            },
            {
              titulo: "Garantía por escrito",
              texto: `Según la calidad de la pieza: hasta ${
                textoGarantia("original") ?? "[PENDIENTE]"
              }.`,
            },
          ].map((item) => (
            <div key={item.titulo}>
              <h2 className="text-[0.9375rem] font-medium">{item.titulo}</h2>
              <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-apagado">
                {item.texto}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* -------------------------------------------- reparaciones frecuentes */}
      <section className="contenedor py-14 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-h2">Lo que más nos entra</h2>
          <Link
            href="/reparar"
            className="rounded text-[0.9375rem] underline underline-offset-4 hover:text-acento-texto"
          >
            Ver las 15 reparaciones
          </Link>
        </div>

        <ul className="mt-8 grid gap-px overflow-hidden rounded-lg border border-filete bg-filete sm:grid-cols-2">
          {destacadas.map((reparacion) => (
            <li key={reparacion.slug} className="bg-superficie">
              <Link
                href={`/reparar/${reparacion.slug}`}
                className="flex h-full flex-col justify-between gap-4 p-6 transition-colors hover:bg-hundido"
              >
                <div>
                  <h3 className="text-h3">{reparacion.nombre}</h3>
                  {reparacion.seo.resumen && (
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-apagado">
                      {reparacion.seo.resumen}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  {sedes.map((sede) => {
                    const desde = precioDesde(reparacion.slug, sede.slug as SedeSlug);
                    return (
                      <p key={sede.slug} className="text-[0.8125rem]">
                        <span className="text-tenue">{sede.nombre}: </span>
                        {desde !== null ? (
                          <span className="cifra font-semibold">
                            desde {formatearPrecio(desde)}
                          </span>
                        ) : (
                          <span className="text-apagado">a consultar</span>
                        )}
                      </p>
                    );
                  })}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------- compramos */}
      <section className="bloque-oscuro">
        <div className="contenedor flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-16">
          <div className="prosa">
            <h2 className="text-h2">También te lo compramos</h2>
            <p className="mt-4 leading-relaxed text-lienzo/70">
              Si vas a cambiar de móvil, te compramos el que tienes. Sin
              calculadora que te dé una cifra y luego te la baje: lo vemos en el
              taller y te damos un precio que se sostiene.
            </p>
          </div>
          <Link
            href="/vender-tu-iphone"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-lienzo px-6 py-3.5 font-medium text-tinta transition-opacity hover:opacity-90"
          >
            Ver cómo funciona
          </Link>
        </div>
      </section>

      {/* --------------------------------------------------------- confianza */}
      <section className="contenedor py-14 md:py-20">
        <h2 className="text-h2">Por qué en OnFix</h2>
        <div className="prosa mt-5">
          <p className="leading-relaxed text-apagado">
            Somos dos talleres propios, con técnicos propios. La reparación se
            hace donde dejas el móvil: no se envía a un laboratorio central ni
            pasa por intermediarios.
          </p>
          <p className="mt-5 leading-relaxed text-apagado">
            Para terminar esta sección sin inventar nada hacen falta:{" "}
            <Marcador>años de actividad</Marcador>
            <Marcador>número de reparaciones al mes</Marcador>
            <Marcador>reseñas reales y de dónde salen</Marcador>
            <Marcador>maquinaria del taller</Marcador>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------- las sedes */}
      <section className="border-t border-filete bg-hundido">
        <div className="contenedor py-14">
          <h2 className="text-h2">Dónde estamos</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-8">
            {sedes.map((sede) => {
              const bloques = horarioAgrupado(interpretarHorario(sede.horario));
              return (
                <div
                  key={sede.slug}
                  className={`sede-${sede.slug} rounded-lg border border-filete bg-superficie p-6`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-h3">{sede.nombre}</h3>
                    <span
                      className={`marca-sede marca-sede-${sede.slug} rounded bg-acento/15 px-2 py-0.5 text-[0.6875rem] font-medium text-acento-texto`}
                    >
                      tu taller
                    </span>
                  </div>
                  {sede.direccion && (
                    <address className="mt-2 not-italic text-[0.9375rem] text-apagado">
                      {sede.direccion}
                    </address>
                  )}
                  {bloques.length > 0 && (
                    <p className="mt-3 text-[0.875rem] text-tenue">
                      {bloques[0].dias}: {bloques[0].horas}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-[0.9375rem]">
            <Link href="/contacto" className="rounded underline underline-offset-4">
              Horarios completos y cómo llegar
            </Link>
          </p>
        </div>
      </section>

      {/* --------------------------------------------------- no es un iPhone */}
      <section className="contenedor flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
        <div className="prosa">
          <h2 className="text-h3">¿No es un iPhone?</h2>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-apagado">
            El tarifario cubre iPhone desde el X y el 11. Lo demás no está en la
            tabla, pero cuéntanoslo y te decimos si tiene arreglo.
          </p>
        </div>
        {otraMarca && (
          <BotonWhatsapp href={otraMarca}>Preguntar por WhatsApp</BotonWhatsapp>
        )}
      </section>
    </>
  );
}
