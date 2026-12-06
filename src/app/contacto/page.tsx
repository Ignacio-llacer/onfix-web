import type { Metadata } from "next";
import { BotonWhatsapp } from "@/components/BotonWhatsapp";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import {
  abreFinDeSemana,
  especificacionSchema,
  horarioAgrupado,
  interpretarHorario,
} from "@/lib/horario";
import { sedes } from "@/lib/tarifario";
import { SITIO } from "@/lib/sitio";
import type { Sede } from "@/lib/tipos";
import { enlaceOtraMarca } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contacto: taller de reparación de iPhone en Granada",
  description:
    "Dirección, horario y WhatsApp del taller de OnFix en Granada. " +
    "Sin cita previa y con diagnóstico gratuito.",
  alternates: { canonical: "/contacto" },
};

/** El teléfono para tel:, sin espacios. */
function paraLlamar(telefono: string | null, whatsapp: string | null) {
  if (whatsapp) return `+${whatsapp}`;
  return telefono ? `+34${telefono.replace(/\s/g, "")}` : null;
}

function FichaSede({ sede }: { sede: Sede }) {
  const dias = interpretarHorario(sede.horario);
  const bloques = horarioAgrupado(dias);
  const telefono = paraLlamar(sede.telefono, sede.whatsapp);
  const whatsapp = enlaceOtraMarca(sede, "iPhone");

  return (
    <section
      className={`sede-${sede.slug} rounded-lg border border-filete bg-celda p-6 md:p-8`}
      aria-labelledby={`sede-${sede.slug}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 id={`sede-${sede.slug}`} className="display text-h2">
          {sede.nombre}
        </h2>
        <span
          className={`marca-sede marca-sede-${sede.slug} rounded bg-alzado px-2 py-1 text-[0.6875rem] font-medium text-gris`}
        >
          tu taller
        </span>
      </div>

      <dl className="mt-6 space-y-5 text-[0.9375rem]">
        {sede.direccion && (
          <div>
            <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
              Dirección
            </dt>
            <dd className="mt-1.5">
              <address className="not-italic">{sede.direccion}</address>
              {sede.mapa && (
                <a
                  href={sede.mapa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-block rounded text-[0.875rem] underline underline-offset-4 hover:text-gris"
                >
                  Ver cómo llegar
                </a>
              )}
            </dd>
          </div>
        )}

        {bloques.length > 0 && (
          <div>
            <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
              Horario
            </dt>
            <dd className="mt-1.5">
              <table className="w-full max-w-sm text-left">
                <caption className="sr-only">
                  Horario del taller de {sede.nombre}
                </caption>
                <tbody>
                  {bloques.map((bloque) => (
                    <tr key={bloque.dias} className="align-baseline">
                      <th scope="row" className="py-1 pr-4 font-normal text-gris">
                        {bloque.dias}
                      </th>
                      <td
                        className={`cifra py-1 text-[0.875rem] ${
                          bloque.horas === "Cerrado" ? "text-gris" : ""
                        }`}
                      >
                        {bloque.horas}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </dd>
          </div>
        )}

        {telefono && (
          <div>
            <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
              Teléfono
            </dt>
            <dd className="mt-1.5">
              <a
                href={`tel:${telefono}`}
                className="cifra rounded underline-offset-4 hover:underline"
              >
                {sede.telefono ?? telefono}
              </a>
            </dd>
          </div>
        )}
      </dl>

      {whatsapp && (
        <div className="mt-7">
          <BotonWhatsapp href={whatsapp} etiqueta={`al taller de ${sede.nombre}`}>
            Escribir a {sede.nombre}
          </BotonWhatsapp>
        </div>
      )}

      {/* Datos estructurados por sede: un LocalBusiness por taller, con su
          dirección, teléfono y horario. Es lo que Google necesita para el SEO
          local. Hoy solo hay uno, el de Granada. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: `${SITIO.nombre} ${sede.nombre}`,
            description: `Servicio técnico de iPhone en ${sede.nombre}. Reparación con precio por modelo y compra de dispositivos.`,
            url: `${SITIO.url}/contacto`,
            ...(sede.direccion
              ? {
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: sede.direccion,
                    addressCountry: "ES",
                  },
                }
              : {}),
            ...(sede.whatsapp ? { telephone: `+${sede.whatsapp}` } : {}),
            ...(sede.email ? { email: sede.email } : {}),
            ...(sede.mapa ? { hasMap: sede.mapa } : {}),
            openingHoursSpecification: especificacionSchema(dias),
          }),
        }}
      />
    </section>
  );
}

export default function Contacto() {
  const algunFinDeSemana = sedes.some((s) =>
    abreFinDeSemana(interpretarHorario(s.horario))
  );

  return (
    <>
      <CabeceraPagina
        titulo="Escríbenos o pásate por el taller"
        entradilla="WhatsApp es la vía más rápida: contesta el taller, no un centro de llamadas. También puedes venir sin cita y te decimos qué tiene tu iPhone en el momento."
      />

      <div className="contenedor py-12 md:py-16">
        <div
          className={`grid gap-6 md:gap-8 ${
            sedes.length > 1 ? "md:grid-cols-2" : "max-w-2xl"
          }`}
        >
          {sedes.map((sede) => (
            <FichaSede key={sede.slug} sede={sede} />
          ))}
        </div>

        {/* Si hay más de un taller, los horarios no coinciden, y eso se dice
            en lugar de dejar que alguien se plante en la puerta un sábado. */}
        {sedes.length > 1 && algunFinDeSemana && (
          <p className="prosa mt-8 rounded-md border border-filete bg-alzado px-5 py-4 text-[0.9375rem] leading-relaxed text-gris">
            Los talleres no abren lo mismo: fíjate en el horario de tu ciudad
            antes de venir, sobre todo el fin de semana.
          </p>
        )}

        <div className="prosa mt-12">
          <h2 className="text-h3">Antes de escribir</h2>
          <ul className="mt-4 space-y-3 text-[0.9375rem] leading-relaxed text-gris">
            <li>
              Si buscas el precio de una reparación, está publicado por modelo y
              calidad de repuesto en el{" "}
              <a
                href="/reparar"
                className="text-blanco underline underline-offset-4"
              >
                tarifario
              </a>
              . No hace falta preguntarlo.
            </li>
            <li>
              El diagnóstico es gratuito y sin compromiso, también si al final
              decides no repararlo.
            </li>
            <li>
              Si no es un iPhone, escríbenos igualmente: no está en el tarifario,
              pero eso no significa que no lo veamos.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
