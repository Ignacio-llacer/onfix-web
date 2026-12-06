"use client";

/**
 * Selector de modelo y precio exacto.
 *
 * Recibe los datos ya masticados por el servidor: aquí no se importa ningún
 * JSON del tarifario, para que las 226 kB de tarifas.json no acaben en el
 * bundle del navegador.
 *
 * Cómo está pensado:
 *
 *  - Solo se pintan las calidades que aplican a esta reparación. El laminado de
 *    pantalla sale únicamente en original y la bandeja SIM únicamente en
 *    económica: las que no aplican no aparecen, ni con un guion ni con un
 *    «consultar».
 *  - Cada celda es un taller: su precio, su garantía y su propio botón de
 *    WhatsApp. Así el mensaje lleva siempre la sede correcta sin pedirle al
 *    cliente un paso más, y todas las sedes activas se ven a la vez.
 *  - Si una calidad que sí aplica no tiene precio en esa sede, se dice
 *    «consultar» y el botón usa la plantilla sin precio. El precio no se
 *    inventa y el WhatsApp no desaparece.
 */

import { useId, useState } from "react";
import { BotonWhatsapp } from "./BotonWhatsapp";
import { formatearPrecio } from "@/lib/formato";
import {
  construirEnlace,
  textoReparacion,
  type PlantillasReparacion,
} from "@/lib/mensaje";
import type { Calidad, SedeSlug } from "@/lib/tipos";

export type FilaModelo = {
  slug: string;
  nombre: string;
  generacion: string | null;
  precios: Record<SedeSlug, Record<Calidad, number | null>>;
  publicable: Record<SedeSlug, boolean>;
};

export type OpcionCalidad = {
  clave: Calidad;
  etiqueta: string;
  garantia: string | null;
};

export type SedeBoton = {
  slug: SedeSlug;
  nombre: string;
  whatsapp: string | null;
};

type Props = {
  reparacionNombre: string;
  tiempo: string | null;
  calidades: OpcionCalidad[];
  modelos: FilaModelo[];
  sedes: SedeBoton[];
  plantillas: PlantillasReparacion;
};

export function PrecioPorModelo({
  reparacionNombre,
  tiempo,
  calidades,
  modelos,
  sedes,
  plantillas,
}: Props) {
  const [slug, setSlug] = useState("");
  const idSelect = useId();
  const modelo = modelos.find((m) => m.slug === slug);

  // Los modelos agrupados por generación: 29 opciones seguidas en un desplegable
  // son difíciles de recorrer, y el <optgroup> lo resuelve sin JavaScript.
  const generaciones: { nombre: string; modelos: FilaModelo[] }[] = [];
  for (const m of modelos) {
    const nombre = m.generacion ? `iPhone ${m.generacion}` : "Otros";
    const grupo = generaciones.find((g) => g.nombre === nombre);
    if (grupo) grupo.modelos.push(m);
    else generaciones.push({ nombre, modelos: [m] });
  }

  function enlace(sede: SedeBoton, calidad: Calidad, precio: number | null) {
    const hayPrecio = precio !== null;
    const texto = textoReparacion(
      plantillas,
      {
        modelo: modelo?.nombre ?? "",
        reparacion: reparacionNombre.toLowerCase(),
        sede: sede.nombre,
        calidad: calidades.find((c) => c.clave === calidad)?.etiqueta.toLowerCase(),
        ...(hayPrecio ? { precio: formatearPrecio(precio) } : {}),
      },
      hayPrecio
    );
    return texto ? construirEnlace(sede.whatsapp, texto) : null;
  }

  return (
    <div>
      {/* -------------------------------------------------- selector */}
      <div className="max-w-md">
        <label
          htmlFor={idSelect}
          className="block text-[0.8125rem] font-medium text-gris"
        >
          Tu modelo de iPhone
        </label>
        <select
          id={idSelect}
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="mt-2 w-full appearance-none rounded-md border border-borde-vivo bg-celda bg-[length:1.1rem] bg-[right_0.9rem_center] bg-no-repeat px-4 py-3 pr-11 text-base"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%235b5f63'%3E%3Cpath d='M5.5 7.5 10 12l4.5-4.5'  stroke='%235b5f63' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
          }}
        >
          <option value="">Elige tu modelo…</option>
          {generaciones.map((g) => (
            <optgroup key={g.nombre} label={g.nombre}>
              {g.modelos.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.nombre}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* ---------------------------------------------------- precios */}
      {/* aria-live para que un lector de pantalla anuncie el precio al
          cambiar de modelo, en lugar de dejarlo aparecer en silencio. */}
      <div aria-live="polite" className="mt-8">
        {!modelo ? (
          <p className="text-[0.9375rem] text-gris">
            Elige el modelo y verás el precio de cada calidad de repuesto.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-h3">{modelo.nombre}</h3>
              {tiempo && (
                <span className="text-[0.875rem] text-gris">
                  en el taller: {tiempo}
                </span>
              )}
            </div>

            <div className="mt-5 space-y-4">
              {calidades.map((calidad) => (
                <div
                  key={calidad.clave}
                  className="overflow-hidden rounded-lg border border-filete bg-celda"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-filete px-4 py-3">
                    <span className="font-medium">{calidad.etiqueta}</span>
                    {calidad.garantia && (
                      <span className="text-[0.8125rem] text-gris">
                        {calidad.garantia}
                      </span>
                    )}
                  </div>

                  <div
                    className={`grid divide-x divide-filete ${
                      sedes.length > 1 ? "grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {sedes.map((sede) => {
                      const precio = modelo.precios[sede.slug][calidad.clave];
                      const href = enlace(sede, calidad.clave, precio);
                      return (
                        <div
                          key={sede.slug}
                          className={`sede-${sede.slug} px-4 py-4`}
                        >
                          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-gris">
                            {sede.nombre}{" "}
                            <span
                              className={`marca-sede marca-sede-${sede.slug} rounded bg-alzado px-1.5 py-0.5 text-[0.625rem] tracking-normal text-gris`}
                            >
                              tu taller
                            </span>
                          </p>

                          {precio !== null ? (
                            <p className="cifra mt-1.5 text-2xl font-semibold">
                              {formatearPrecio(precio)}
                            </p>
                          ) : (
                            <p className="mt-1.5 text-[0.9375rem] text-gris">
                              A consultar
                            </p>
                          )}

                          {href && (
                            <div className="mt-3">
                              <BotonWhatsapp
                                href={href}
                                variante="linea"
                                etiqueta={`sobre ${calidad.etiqueta} en ${sede.nombre}`}
                              >
                                {precio !== null ? "Preguntar" : "Pedir precio"}
                              </BotonWhatsapp>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
