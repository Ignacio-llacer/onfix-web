import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";
import {
  condiciones,
  descripcionCalidad,
  etiquetaCalidad,
  garantiaMeses,
  textoGarantia,
} from "@/lib/tarifario";
import { CALIDADES } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Términos y garantía de las reparaciones",
  description:
    "Qué cubre la garantía de cada calidad de repuesto, cuántos meses dura y en " +
    "qué condiciones se hacen las reparaciones en OnFix.",
  alternates: { canonical: "/terminos-garantia" },
};

/**
 * Todo el contenido de esta página sale del tarifario: los meses de garantía y
 * las descripciones de la hoja `Políticas`, y las condiciones generales del
 * bloque de abajo de esa misma hoja. Nada está escrito a mano aquí, así que
 * cambiar la garantía es cambiar una celda y re-exportar.
 */
export default function TerminosGarantia() {
  return (
    <>
      <CabeceraPagina
        titulo="Términos y garantía"
        entradilla="Cuánto cubre cada calidad de repuesto, qué entra y qué no. Sin asteriscos."
      />

      <div className="contenedor py-12 md:py-16">
        {/* ------------------------------------------- garantía por calidad */}
        <section>
          <h2 className="display text-h2">Garantía por calidad de repuesto</h2>
          <p className="prosa mt-3 text-[0.9375rem] leading-relaxed text-gris">
            No todas las piezas duran lo mismo ni cuestan lo mismo, así que no
            llevan la misma garantía. El precio de cada calidad está en el{" "}
            <a href="/reparar" className="text-blanco underline underline-offset-4">
              tarifario
            </a>
            .
          </p>

          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-[0.9375rem]">
              <caption className="sr-only">
                Garantía y características de cada calidad de repuesto
              </caption>
              <thead>
                <tr className="border-b-2 border-blanco">
                  <th scope="col" className="py-2.5 pr-6 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris">
                    Calidad
                  </th>
                  <th scope="col" className="py-2.5 pr-6 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris">
                    Garantía
                  </th>
                  <th scope="col" className="py-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris">
                    Qué es
                  </th>
                </tr>
              </thead>
              <tbody>
                {CALIDADES.map((calidad) => {
                  const meses = garantiaMeses(calidad);
                  return (
                    <tr key={calidad} className="border-b border-filete align-baseline">
                      <th scope="row" className="py-4 pr-6 font-medium whitespace-nowrap">
                        {etiquetaCalidad(calidad)}
                      </th>
                      <td className="py-4 pr-6 whitespace-nowrap">
                        {meses !== null ? (
                          <span className="cifra font-medium">
                            {meses === 12 ? "1 año" : `${meses} meses`}
                          </span>
                        ) : (
                          <Marcador>meses de garantía</Marcador>
                        )}
                      </td>
                      <td className="py-4 leading-relaxed text-gris">
                        {descripcionCalidad(calidad) ?? (
                          <Marcador>descripción de la calidad</Marcador>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-5 text-[0.875rem] text-gris">
            En cada reparación se indica qué calidades existen: no todas se pueden
            aplicar a todas las piezas.
          </p>
        </section>

        {/* --------------------------------------------------- condiciones */}
        {condiciones.length > 0 && (
          <section className="mt-14">
            <h2 className="display text-h2">Condiciones generales</h2>
            <ul className="prosa mt-6 space-y-4">
              {condiciones.map((condicion) => (
                <li key={condicion} className="flex gap-3 text-[0.9375rem] leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1 w-3 shrink-0 bg-blanco"
                  />
                  <span className={condicion.includes("[PENDIENTE") ? "text-gris" : ""}>
                    {condicion}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ------------------------------------------------- cómo reclamar */}
        <section className="mt-14">
          <h2 className="display text-h2">Cómo usar la garantía</h2>
          <p className="prosa mt-3 text-[0.9375rem] leading-relaxed text-gris">
            Con el resguardo de la reparación, en el mismo taller donde se hizo.
            Si la pieza ha fallado y entra en garantía, se sustituye sin coste.
          </p>
          <p className="prosa mt-4 text-[0.9375rem] leading-relaxed text-gris">
            <Marcador>plazo para reclamar y si hace falta cita</Marcador>
            <Marcador>si la garantía se puede usar en la otra sede</Marcador>
          </p>
          <p className="prosa mt-5 text-[0.875rem] leading-relaxed text-gris">
            Estas condiciones no sustituyen a los derechos que te da la ley como
            consumidor. El texto legal completo tiene que revisarlo un asesor:{" "}
            <Marcador>revisión legal de esta página</Marcador>
          </p>
        </section>
      </div>
    </>
  );
}
