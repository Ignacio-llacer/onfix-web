"use client";

/**
 * El explorador del tarifario: índice de reparaciones, despiece y precios.
 *
 * Es un solo componente de cliente porque las tres partes comparten estado —la
 * reparación y el modelo elegidos—, y partirlo obligaría a montar un contexto
 * para nada.
 *
 * Sobre el peso: aquí NO llegan las 435 filas del tarifario. Llegan solo las
 * publicables, y lo que falta es «a consultar», que no necesita dato. Hoy eso
 * es una fila. Cuando estén todas seguirán siendo unas decenas de kB, y
 * `tarifas.json` (226 kB) nunca entra en el navegador.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { Despiece } from "./Despiece";
import { getVista } from "./piezas";
import { BotonWhatsapp } from "../BotonWhatsapp";
import { formatearPrecio } from "@/lib/formato";
import { construirEnlace, textoReparacion, type PlantillasReparacion } from "@/lib/mensaje";
import type { Calidad, SedeSlug } from "@/lib/tipos";

export type ItemReparacion = {
  slug: string;
  nombre: string;
  corto: string;
  categoria: string;
  tiempo: string | null;
  resumen: string | null;
  /** Solo las calidades que existen para esta reparación. */
  calidades: { clave: Calidad; etiqueta: string; garantia: string | null }[];
  /** Mínimo publicado por sede. null = sin precio publicado. */
  desde: Record<SedeSlug, number | null>;
};

export type ItemModelo = { slug: string; nombre: string };

export type SedeBoton = { slug: SedeSlug; nombre: string; whatsapp: string | null };

/** Clave `modelo--reparacion`. Solo entran las filas con algún precio. */
export type Publicados = Record<string, Record<SedeSlug, Partial<Record<Calidad, number>>>>;

type Props = {
  reparaciones: ItemReparacion[];
  modelos: ItemModelo[];
  sedes: SedeBoton[];
  publicados: Publicados;
  plantillas: PlantillasReparacion;
};

export function Tarifario({
  reparaciones,
  modelos,
  sedes,
  publicados,
  plantillas,
}: Props) {
  const [slugRep, setSlugRep] = useState(reparaciones[0]?.slug ?? "");
  const [slugMod, setSlugMod] = useState(modelos[0]?.slug ?? "");

  const reparacion = reparaciones.find((r) => r.slug === slugRep) ?? reparaciones[0];
  const modelo = modelos.find((m) => m.slug === slugMod) ?? modelos[0];
  const vista = getVista(reparacion?.slug ?? null);

  const categorias = useMemo(() => {
    const grupos: { nombre: string; items: ItemReparacion[] }[] = [];
    for (const r of reparaciones) {
      const g = grupos.find((x) => x.nombre === r.categoria);
      if (g) g.items.push(r);
      else grupos.push({ nombre: r.categoria, items: [r] });
    }
    return grupos;
  }, [reparaciones]);

  function precio(rep: string, sede: SedeSlug, calidad: Calidad): number | null {
    return publicados[`${modelo?.slug}--${rep}`]?.[sede]?.[calidad] ?? null;
  }

  function enlace(rep: ItemReparacion, sede: SedeBoton, calidad: Calidad) {
    const p = precio(rep.slug, sede.slug, calidad);
    const etiqueta = rep.calidades.find((c) => c.clave === calidad)?.etiqueta ?? "";
    const texto = textoReparacion(
      plantillas,
      {
        modelo: modelo?.nombre ?? "",
        reparacion: rep.nombre.toLowerCase(),
        sede: sede.nombre,
        calidad: etiqueta.toLowerCase(),
        ...(p !== null ? { precio: formatearPrecio(p) } : {}),
      },
      p !== null
    );
    return texto ? construirEnlace(sede.whatsapp, texto) : null;
  }

  if (!reparacion || !modelo) return null;

  /* ------------------------------------------------------ chips de modelo */
  const chipsModelo = (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3">
      <span className="rotulo min-w-24">Tu modelo</span>
      <div className="flex flex-wrap gap-2">
        {modelos.map((m) => {
          const on = m.slug === modelo.slug;
          return (
            <button
              key={m.slug}
              type="button"
              onClick={() => setSlugMod(m.slug)}
              aria-pressed={on}
              className={`border px-3 py-1.5 text-[0.75rem] transition-colors ${
                on
                  ? "border-blanco bg-blanco font-semibold text-negro"
                  : "border-borde-vivo text-gris hover:border-blanco hover:text-blanco"
              }`}
            >
              {m.nombre}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* ============================================ selector y despiece */}
      <div className="border-t border-filete py-6">{chipsModelo}</div>

      <div className="grid gap-5 border-t border-filete pt-6 lg:grid-cols-[minmax(11rem,15rem)_minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* ------------------------------------------------------- índice */}
        <div className="flex flex-col gap-3.5">
          <span className="rotulo">Elige la reparación</span>
          <div className="flex max-h-[38rem] flex-col gap-4 overflow-y-auto pr-1.5">
            {categorias.map((cat) => (
              <div key={cat.nombre} className="flex flex-col gap-1.5">
                <div className="border-b border-filete pb-1 text-[0.5625rem] uppercase tracking-[0.28em] text-gris">
                  {cat.nombre}
                </div>
                {cat.items.map((r) => {
                  const on = r.slug === reparacion.slug;
                  return (
                    <button
                      key={r.slug}
                      type="button"
                      onClick={() => setSlugRep(r.slug)}
                      aria-pressed={on}
                      className={`flex items-center justify-between gap-3 border px-3 py-2.5 text-left transition-colors ${
                        on
                          ? "border-blanco bg-alzado"
                          : "border-transparent text-gris hover:border-borde-vivo"
                      }`}
                    >
                      <span className="text-[0.8125rem] font-semibold leading-tight">
                        {r.corto}
                      </span>
                      <span className="cifra whitespace-nowrap text-[0.6875rem] text-gris">
                        {r.desde.madrid !== null
                          ? `desde ${formatearPrecio(r.desde.madrid)}`
                          : "consultar"}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* ------------------------------------------------------- visor */}
        <div className="border border-filete bg-[radial-gradient(120%_90%_at_50%_0%,#0d0f12_0%,#000_68%)] px-5 pb-4 pt-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="rotulo">Despiece</span>
            <span className="rotulo" aria-live="polite">{vista.nota}</span>
          </div>
          <Despiece reparacion={reparacion.slug} />
        </div>

        {/* ------------------------------------------------------- panel */}
        <div className="flex flex-col gap-5 border border-filete bg-celda p-5" aria-live="polite">
          <div>
            <span className="rotulo">{reparacion.categoria}</span>
            <h3 className="display mt-2 text-[1.75rem]">{reparacion.nombre}</h3>
            {reparacion.tiempo && (
              <p className="rotulo mt-2">En taller · {reparacion.tiempo}</p>
            )}
          </div>

          {reparacion.resumen && (
            <p className="text-[0.875rem] leading-relaxed text-gris">
              {reparacion.resumen}
            </p>
          )}

          <div className="flex flex-col gap-2 border-t border-filete pt-4">
            {sedes.map((sede) => {
              const d = reparacion.desde[sede.slug];
              return (
                <div
                  key={sede.slug}
                  className={`sede-${sede.slug} flex items-baseline justify-between gap-3 px-3 py-2`}
                >
                  <span className="rotulo">
                    {sede.nombre}
                    <span
                      className={`marca-sede marca-sede-${sede.slug} ml-1.5 text-blanco`}
                    >
                      ·
                    </span>
                  </span>
                  {d !== null ? (
                    <span className="display cifra text-2xl">
                      desde {formatearPrecio(d)}
                    </span>
                  ) : (
                    <span className="text-[0.8125rem] text-gris">a consultar</span>
                  )}
                </div>
              );
            })}
          </div>

          <Link
            href={`/reparar/${reparacion.slug}`}
            className="boton boton-linea w-full"
          >
            Ver por modelo
          </Link>
        </div>
      </div>

      {/* ================================================ precios del modelo */}
      <div id="precios" className="mt-20 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="rotulo">Tarifa pública · IVA incluido</p>
            <h2 className="display mt-3 text-h2">
              Precios de tu {modelo.nombre}
            </h2>
          </div>
          <p className="max-w-[40ch] text-[0.875rem] leading-relaxed text-gris">
            Cada reparación muestra solo las calidades que existen para ella.
            Madrid y Granada, siempre las dos a la vista: los precios difieren
            porque los costes de cada taller difieren.
          </p>
        </div>

        <div className="mt-8 border-t border-filete pt-6">{chipsModelo}</div>

        <div className="mt-6 flex flex-col gap-3.5">
          {reparaciones.map((r) => (
            <div key={r.slug} className="border border-filete bg-celda">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-filete px-5 py-4">
                <div className="flex flex-wrap items-baseline gap-3.5">
                  <span className="text-[0.5625rem] uppercase tracking-[0.28em] text-gris">
                    {r.categoria}
                  </span>
                  <h3 className="display text-[1.5rem]">
                    <Link href={`/reparar/${r.slug}`} className="underline-offset-4 hover:underline">
                      {r.nombre}
                    </Link>
                  </h3>
                </div>
                {r.tiempo && <span className="rotulo">{r.tiempo}</span>}
              </div>

              {/* Rejilla de tres columnas: calidad, Madrid, Granada. En móvil
                  cada calidad se apila y las dos sedes quedan a la par. */}
              <div className="grid grid-cols-1 gap-px bg-filete sm:grid-cols-[minmax(9rem,1.3fr)_minmax(8rem,1fr)_minmax(8rem,1fr)]">
                <div className="hidden bg-negro px-5 py-2.5 text-[0.5625rem] uppercase tracking-[0.24em] text-gris sm:block">
                  Calidad
                </div>
                {sedes.map((s) => (
                  <div
                    key={s.slug}
                    className={`sede-${s.slug} hidden bg-negro px-5 py-2.5 text-[0.5625rem] uppercase tracking-[0.24em] text-gris sm:block`}
                  >
                    {s.nombre}
                    <span className={`marca-sede marca-sede-${s.slug} ml-1.5 text-blanco`}>
                      · tu taller
                    </span>
                  </div>
                ))}

                {r.calidades.map((c) => (
                  <div key={c.clave} className="contents">
                    <div className="bg-celda px-5 py-4">
                      <p className="text-[0.875rem] font-semibold">{c.etiqueta}</p>
                      {c.garantia && (
                        <p className="text-[0.6875rem] text-gris">Garantía {c.garantia}</p>
                      )}
                    </div>

                    {sedes.map((s) => {
                      const p = precio(r.slug, s.slug, c.clave);
                      const href = enlace(r, s, c.clave);
                      return (
                        <div
                          key={s.slug}
                          className={`sede-${s.slug} flex flex-wrap items-center justify-between gap-3 bg-celda px-5 py-4`}
                        >
                          <span className="flex items-baseline gap-2">
                            <span className="text-[0.5625rem] uppercase tracking-[0.2em] text-gris sm:hidden">
                              {s.nombre}
                            </span>
                            {p !== null ? (
                              <span className="display cifra text-[2rem]">
                                {formatearPrecio(p)}
                              </span>
                            ) : (
                              <span className="text-[0.8125rem] text-gris">a consultar</span>
                            )}
                          </span>
                          {href && (
                            <BotonWhatsapp
                              href={href}
                              variante="linea"
                              etiqueta={`sobre ${c.etiqueta} de ${r.nombre} en ${s.nombre}`}
                            >
                              WhatsApp
                            </BotonWhatsapp>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
