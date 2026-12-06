/**
 * Tabla completa de precios de una reparación.
 *
 * Componente de servidor: se renderiza en el HTML sin una línea de JavaScript.
 * Es la versión que lee un rastreador y la que sigue funcionando si el selector
 * de modelo no carga.
 *
 * Solo aparecen las calidades que aplican a esta reparación. Y solo los modelos
 * con precio publicado en alguna sede: los demás tienen su camino en el
 * selector, hacia WhatsApp.
 *
 * En móvil la tabla se desplaza en horizontal dentro de su contenedor. Una tabla
 * de precios con seis columnas no cabe en 360 px, y aplastarla la haría
 * ilegible: es mejor que se pueda arrastrar.
 */

import {
  etiquetaCalidad,
  etiquetaCorta,
  formatearPrecio,
  getTarifa,
  sedes,
  textoGarantia,
  variasSedes,
} from "@/lib/tarifario";
import type { Calidad, Modelo, Reparacion, SedeSlug } from "@/lib/tipos";

export function TablaPrecios({
  reparacion,
  calidades,
  modelos,
}: {
  reparacion: Reparacion;
  calidades: Calidad[];
  modelos: Modelo[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse text-left text-[0.875rem]">
        <caption className="sr-only">
          Precio de {reparacion.nombre.toLowerCase()} por modelo de iPhone,
          calidad de repuesto y taller.
        </caption>

        <thead>
          {/* Con varias sedes, dos filas de cabecera: arriba el taller, abajo
              la calidad. El colspan agrupa las calidades bajo su sede, que es
              lo que hace legible una tabla de seis columnas. Con una sola sede
              esa fila no dice nada y no se pinta. */}
          {variasSedes && (
          <tr>
            <td className="border-b border-filete" />
            {sedes.map((sede) => (
              <th
                key={sede.slug}
                scope="colgroup"
                colSpan={calidades.length}
                className={`sede-${sede.slug} border-b border-l border-filete px-3 py-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris`}
              >
                {sede.nombre}{" "}
                <span
                  className={`marca-sede marca-sede-${sede.slug} rounded bg-alzado px-1.5 py-0.5 text-[0.5625rem] tracking-normal text-gris`}
                >
                  tu taller
                </span>
              </th>
            ))}
          </tr>
          )}
          <tr>
            <th
              scope="col"
              className="border-b-2 border-blanco px-3 py-2 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris"
            >
              Modelo
            </th>
            {sedes.map((sede) =>
              calidades.map((calidad, i) => (
                <th
                  key={`${sede.slug}-${calidad}`}
                  scope="col"
                  className={`sede-${sede.slug} border-b-2 border-blanco px-3 py-2 text-right text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris ${
                    i === 0 ? "border-l border-l-filete" : ""
                  }`}
                >
                  {etiquetaCorta(calidad)}
                </th>
              ))
            )}
          </tr>
        </thead>

        <tbody>
          {modelos.map((modelo) => {
            const tarifa = getTarifa(modelo.slug, reparacion.slug);
            return (
              <tr key={modelo.slug} className="border-b border-filete">
                <th scope="row" className="px-3 py-3 font-medium whitespace-nowrap">
                  {modelo.nombre}
                </th>

                {sedes.map((sede) =>
                  calidades.map((calidad, i) => {
                    const precio =
                      tarifa?.precios[sede.slug as SedeSlug][calidad] ?? null;
                    return (
                      <td
                        key={`${sede.slug}-${calidad}`}
                        className={`sede-${sede.slug} px-3 py-3 text-right ${
                          i === 0 ? "border-l border-l-filete" : ""
                        }`}
                      >
                        {precio !== null ? (
                          <span className="cifra font-medium">
                            {formatearPrecio(precio)}
                          </span>
                        ) : (
                          <span className="text-gris">a consultar</span>
                        )}
                      </td>
                    );
                  })
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="mt-4 text-[0.8125rem] text-gris">
        Garantía:{" "}
        {calidades
          .map((c) => `${etiquetaCalidad(c).toLowerCase()}, ${textoGarantia(c)}`)
          .join(" · ")}
        . Precios finales con IVA incluido.
      </p>
    </div>
  );
}
