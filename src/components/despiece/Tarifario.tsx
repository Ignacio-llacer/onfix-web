"use client";

/**
 * El explorador del tarifario: eliges reparación y modelo, y ves el despiece y
 * el precio exacto de las dos sedes.
 *
 * Un solo componente de cliente porque las partes comparten estado, y
 * partirlo obligaría a montar un contexto para nada.
 *
 * MÓVIL PRIMERO. Las decisiones que lo condicionan todo:
 *
 *  - Reparación y modelo se eligen con <select> nativos hasta `lg`. Veintinueve
 *    chips de modelo son diez filas de botones en un móvil, y un índice con
 *    scroll interno dentro de una página que ya hace scroll es una trampa. El
 *    desplegable del sistema es mejor que cualquier cosa que yo dibuje.
 *  - En escritorio esos mismos datos se pintan como índice y chips, que es
 *    donde hay sitio y donde se agradece verlo todo a la vez.
 *  - La sección de precios enseña SOLO la reparación elegida. El mock ponía las
 *    quince, que en móvil son 135 bloques apilados y además duplican /reparar.
 *    La página ya tiene un selector: usarlo es la respuesta.
 *
 * Sobre el peso: aquí no llegan las 435 filas del tarifario. Llegan solo las
 * publicables; lo que falta es «a consultar» y no necesita dato.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { Despiece } from "./Despiece";
import { getVista } from "./piezas";
import { BotonWhatsapp } from "../BotonWhatsapp";
import { SelectorSede } from "../SelectorSede";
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
  calidades: { clave: Calidad; etiqueta: string; garantia: string | null }[];
  desde: Record<SedeSlug, number | null>;
};

export type ItemModelo = { slug: string; nombre: string };
export type SedeBoton = { slug: SedeSlug; nombre: string; whatsapp: string | null };
export type Publicados = Record<string, Record<SedeSlug, Partial<Record<Calidad, number>>>>;

type Props = {
  reparaciones: ItemReparacion[];
  modelos: ItemModelo[];
  sedes: SedeBoton[];
  publicados: Publicados;
  plantillas: PlantillasReparacion;
  /**
   * Modelo con el que arranca la página.
   *
   * Lo calcula el servidor: el más nuevo que tenga precio publicado para la
   * primera reparación. Sin esto arrancaba en el iPhone 16 Pro Max, que aún no
   * tiene precio, y lo primero que veía un visitante eran seis «a consultar»
   * en vez del tarifario funcionando. Cuando estén todos los precios, el más
   * nuevo volverá a ser el que salga: no hay nada codificado a mano.
   */
  modeloInicial: string;
};

const CLASE_SELECT =
  "w-full appearance-none border border-borde-vivo bg-celda px-4 py-3.5 pr-11 text-[0.9375rem] text-blanco " +
  "bg-[length:1.1rem] bg-[right_0.9rem_center] bg-no-repeat";

const FLECHA = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5.5 8L10 12.5 14.5 8' stroke='%239fa3a9' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
};

export function Tarifario({
  reparaciones,
  modelos,
  sedes,
  publicados,
  plantillas,
  modeloInicial,
}: Props) {
  const [slugRep, setSlugRep] = useState(reparaciones[0]?.slug ?? "");
  const [slugMod, setSlugMod] = useState(modeloInicial);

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

  if (!reparacion || !modelo) return null;

  function precio(sede: SedeSlug, calidad: Calidad): number | null {
    return publicados[`${modelo!.slug}--${reparacion!.slug}`]?.[sede]?.[calidad] ?? null;
  }

  function enlace(sede: SedeBoton, calidad: Calidad) {
    const p = precio(sede.slug, calidad);
    const etiqueta = reparacion!.calidades.find((c) => c.clave === calidad)?.etiqueta ?? "";
    const texto = textoReparacion(
      plantillas,
      {
        modelo: modelo!.nombre,
        reparacion: reparacion!.nombre.toLowerCase(),
        sede: sede.nombre,
        calidad: etiqueta.toLowerCase(),
        ...(p !== null ? { precio: formatearPrecio(p) } : {}),
      },
      p !== null
    );
    return texto ? construirEnlace(sede.whatsapp, texto) : null;
  }

  return (
    <>
      {/* ================================================== elegir, en móvil
          Dos desplegables nativos y el conmutador de sede. Es lo primero que
          se ve y cabe en una pantalla. */}
      <div className="flex flex-col gap-4 border-t border-filete py-6 lg:hidden">
        <div>
          <label htmlFor="rep-movil" className="rotulo mb-2 block">
            Qué hay que reparar
          </label>
          <select
            id="rep-movil"
            value={reparacion.slug}
            onChange={(e) => setSlugRep(e.target.value)}
            className={CLASE_SELECT}
            style={FLECHA}
          >
            {categorias.map((c) => (
              <optgroup key={c.nombre} label={c.nombre}>
                {c.items.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mod-movil" className="rotulo mb-2 block">
            Tu modelo
          </label>
          <select
            id="mod-movil"
            value={modelo.slug}
            onChange={(e) => setSlugMod(e.target.value)}
            className={CLASE_SELECT}
            style={FLECHA}
          >
            {modelos.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="rotulo">Tu taller</span>
          <SelectorSede sedes={sedes} />
        </div>
      </div>

      {/* ============================================= elegir, en escritorio */}
      <div className="hidden border-t border-filete py-6 lg:block">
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

        <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-3">
          <span className="rotulo min-w-24">Tu taller</span>
          <SelectorSede sedes={sedes} />
          <span className="text-[0.75rem] text-gris">
            Se marca la tuya. Las dos siguen a la vista.
          </span>
        </div>
      </div>

      {/* ============================================== despiece y precio */}
      <div className="grid gap-5 border-t border-filete pt-6 lg:grid-cols-[minmax(11rem,15rem)_minmax(0,1.5fr)_minmax(0,1fr)]">
        {/* índice: solo en escritorio, donde hay sitio para verlo entero */}
        <div className="hidden flex-col gap-3.5 lg:flex">
          <span className="rotulo">Elige la reparación</span>
          <div className="flex flex-col gap-4">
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

        {/* visor */}
        <div className="border border-filete bg-[radial-gradient(120%_90%_at_50%_0%,#0d0f12_0%,#000_68%)] px-4 pb-4 pt-4 sm:px-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="rotulo">Despiece</span>
            <span className="rotulo text-right" aria-live="polite">
              {vista.nota}
            </span>
          </div>
          <Despiece reparacion={reparacion.slug} />
        </div>

        {/* ficha */}
        <div
          className="flex flex-col gap-5 border border-filete bg-celda p-5"
          aria-live="polite"
        >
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

          <Link href={`/reparar/${reparacion.slug}`} className="boton boton-linea w-full">
            Ver los 29 modelos
          </Link>
        </div>
      </div>

      {/* ==================================== precio del modelo elegido
          Solo la reparación seleccionada. El índice completo vive en /reparar
          y no tiene sentido duplicarlo aquí: la página ya tiene un selector. */}
      <div id="precios" className="mt-14 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="rotulo">Tarifa pública · IVA incluido</p>
            <h2 className="display mt-3 text-h2">
              {reparacion.corto} · {modelo.nombre}
            </h2>
          </div>
          <Link
            href="/reparar"
            className="text-[0.8125rem] text-gris underline underline-offset-4 hover:text-blanco"
          >
            Ver las {reparaciones.length} reparaciones
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {reparacion.calidades.map((c) => (
            <div key={c.clave} className="border border-filete bg-celda">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-filete px-4 py-3 sm:px-5">
                <span className="text-[0.9375rem] font-semibold">{c.etiqueta}</span>
                {c.garantia && (
                  <span className="rotulo">Garantía {c.garantia}</span>
                )}
              </div>

              {/* Las dos sedes a la par también en móvil: son dos cifras
                  cortas y compararlas es justo lo que se viene a hacer. */}
              <div className="grid grid-cols-2 gap-px bg-filete">
                {sedes.map((s) => {
                  const p = precio(s.slug, c.clave);
                  const href = enlace(s, c.clave);
                  return (
                    <div
                      key={s.slug}
                      className={`sede-${s.slug} flex flex-col gap-3 bg-celda px-4 py-4 sm:px-5`}
                    >
                      <div>
                        <p className="text-[0.5625rem] uppercase tracking-[0.2em] text-gris">
                          {s.nombre}
                          <span
                            className={`marca-sede marca-sede-${s.slug} ml-1.5 text-blanco`}
                          >
                            · tu taller
                          </span>
                        </p>
                        {p !== null ? (
                          <p className="display cifra mt-1 text-[2.25rem]">
                            {formatearPrecio(p)}
                          </p>
                        ) : (
                          <p className="mt-1.5 text-[0.875rem] text-gris">A consultar</p>
                        )}
                      </div>
                      {href && (
                        <BotonWhatsapp
                          href={href}
                          variante="linea"
                          etiqueta={`sobre ${c.etiqueta} en ${s.nombre}`}
                        >
                          WhatsApp
                        </BotonWhatsapp>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
