"use client";

/**
 * El explorador del tarifario: eliges reparación, modelo y calidad de
 * repuesto, y ves el despiece y el precio.
 *
 * Un solo componente de cliente porque las partes comparten estado.
 *
 * MÓVIL PRIMERO. Hasta `lg`, reparación y modelo se eligen con <select>
 * nativos: veintinueve chips son diez filas de botones en un móvil, y un
 * índice con scroll propio dentro de una página que ya hace scroll es una
 * trampa. En escritorio se pintan como índice y chips, que es donde hay sitio.
 *
 * Sobre el peso: aquí no llegan las 435 filas del tarifario, solo las
 * publicables. Lo ausente es un precio por publicar y no necesita dato.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { Despiece } from "./Despiece";
import { getVista } from "./piezas";
import { BotonWhatsapp } from "../BotonWhatsapp";
import { SelectorSede } from "../SelectorSede";
import { formatearPrecio } from "@/lib/formato";
import { construirEnlace, textoReparacion, type PlantillasReparacion } from "@/lib/mensaje";
import { useSedePreferida } from "@/lib/usar-sede";
import type { Calidad, SedeSlug } from "@/lib/tipos";

/**
 * Qué se pinta donde todavía no hay precio.
 *
 * En desarrollo, un marcador visible: así se ve la maqueta completa y se
 * juzga el diseño sin que los huecos distraigan. En producción NO puede salir
 * un «XXX» a un cliente, así que ahí se dice lo que es.
 */
const HUECO_PRECIO = process.env.NODE_ENV === "production" ? "A consultar" : "XXX €";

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
  /** Modelo con el que arranca: el más nuevo que tenga precio publicado. */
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
  const [calidadElegida, setCalidadElegida] = useState<Calidad | null>(null);
  const sedePreferida = useSedePreferida();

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

  /* La calidad elegida puede no existir en la reparación nueva —el laminado
     solo tiene original—, así que se valida en cada render en lugar de
     sincronizarla con un efecto. */
  const calidad =
    calidadElegida && reparacion.calidades.some((c) => c.clave === calidadElegida)
      ? calidadElegida
      : reparacion.calidades[0].clave;

  /* Antes de hidratar no se sabe la sede preferida: se usa la primera, que es
     un valor válido y no un hueco. Y una cookie que apunte a una sede que ya
     no está activa —quedan de cuando había dos— se ignora: si no, el precio
     saldría «a consultar» aunque esté publicado. */
  const sedeFoco =
    sedes.find((s) => s.slug === sedePreferida)?.slug ?? sedes[0].slug;
  const variasSedes = sedes.length > 1;

  function precio(sede: SedeSlug, cal: Calidad): number | null {
    return publicados[`${modelo!.slug}--${reparacion!.slug}`]?.[sede]?.[cal] ?? null;
  }

  function enlace(sede: SedeBoton, cal: Calidad) {
    const p = precio(sede.slug, cal);
    const etiqueta = reparacion!.calidades.find((c) => c.clave === cal)?.etiqueta ?? "";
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
      {/* ================================================== elegir, en móvil */}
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

        {variasSedes && (
          <div className="flex items-center justify-between gap-4">
            <span className="rotulo">Tu taller</span>
            <SelectorSede sedes={sedes} />
          </div>
        )}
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

        {variasSedes && (
          <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-3">
            <span className="rotulo min-w-24">Tu taller</span>
            <SelectorSede sedes={sedes} />
            <span className="text-[0.75rem] text-gris">
              Se marca la tuya. Las demás siguen a la vista.
            </span>
          </div>
        )}
      </div>

      {/* ================================== índice · despiece · ficha
          En escritorio las tres columnas comparten una altura fija, atada a la
          del navegador: si no, la fila crecía hasta el índice —que es la más
          alta— y el visor y la ficha quedaban con un hueco muerto debajo. Lo
          que no cabe desborda dentro de su columna, no estirando la fila. */}
      <div className="grid gap-5 border-t border-filete pt-6 lg:h-[clamp(32rem,calc(100svh-8rem),44rem)] lg:grid-cols-[minmax(10rem,13rem)_minmax(0,1.15fr)_minmax(20rem,0.95fr)]">
        {/* índice: solo en escritorio */}
        <div className="hidden min-h-0 flex-col gap-3.5 lg:flex">
          <span className="rotulo shrink-0">Elige la reparación</span>
          <div className="scroll-fino flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-2">
            {categorias.map((cat) => (
              <div key={cat.nombre} className="flex flex-col gap-1.5">
                <div className="border-b border-filete pb-1 text-[0.5625rem] uppercase tracking-[0.28em] text-gris">
                  {cat.nombre}
                </div>
                {cat.items.map((r) => {
                  const on = r.slug === reparacion.slug;
                  const d = r.desde[sedeFoco];
                  return (
                    <button
                      key={r.slug}
                      type="button"
                      onClick={() => setSlugRep(r.slug)}
                      aria-pressed={on}
                      className={`flex items-center justify-between gap-2 border px-3 py-2.5 text-left transition-colors ${
                        on
                          ? "border-blanco bg-alzado"
                          : "border-transparent text-gris hover:border-borde-vivo"
                      }`}
                    >
                      <span className="text-[0.8125rem] font-semibold leading-tight">
                        {r.corto}
                      </span>
                      <span className="cifra whitespace-nowrap text-[0.6875rem] text-gris">
                        {d !== null ? `desde ${formatearPrecio(d)}` : HUECO_PRECIO}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* visor: el rótulo arriba fijo y el aparato ocupando el resto */}
        <div className="flex min-h-0 flex-col border border-filete bg-[radial-gradient(120%_90%_at_50%_0%,#0d0f12_0%,#000_68%)] px-4 pb-4 pt-4 sm:px-5">
          <div className="flex shrink-0 items-baseline justify-between gap-4">
            <span className="rotulo">Despiece</span>
            <span className="rotulo text-right" aria-live="polite">
              {vista.nota}
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <Despiece reparacion={reparacion.slug} />
          </div>
        </div>

        {/* ------------------------------------------------------- la ficha */}
        <div
          className="scroll-fino flex min-h-0 flex-col overflow-y-auto border border-filete bg-celda p-5 sm:p-6"
          aria-live="polite"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="rotulo">{reparacion.categoria}</span>
            {reparacion.tiempo && <span className="rotulo">{reparacion.tiempo}</span>}
          </div>

          <h3 className="display mt-3 text-[1.875rem]">{reparacion.nombre}</h3>

          {reparacion.resumen && (
            <p className="mt-4 border-t border-filete pt-4 text-[0.875rem] leading-relaxed text-gris">
              {reparacion.resumen}
            </p>
          )}

          {/* calidades: solo las que existen para esta reparación */}
          <p className="rotulo mt-6">Elige calidad de repuesto</p>
          <div className="mt-3 flex flex-col gap-2">
            {reparacion.calidades.map((c) => {
              const on = c.clave === calidad;
              const p = precio(sedeFoco, c.clave);
              return (
                <button
                  key={c.clave}
                  type="button"
                  onClick={() => setCalidadElegida(c.clave)}
                  aria-pressed={on}
                  className={`flex items-center justify-between gap-4 border px-4 py-3 text-left transition-colors ${
                    on
                      ? "border-blanco bg-alzado"
                      : "border-filete hover:border-borde-vivo"
                  }`}
                >
                  <span>
                    <span className="block text-[0.875rem] font-semibold">
                      {c.etiqueta}
                    </span>
                    {c.garantia && (
                      <span className="block text-[0.6875rem] text-gris">
                        Garantía {c.garantia}
                      </span>
                    )}
                  </span>
                  <span
                    className={`display cifra whitespace-nowrap text-[1.5rem] ${
                      p === null ? "text-gris" : ""
                    }`}
                  >
                    {p !== null ? formatearPrecio(p) : HUECO_PRECIO}
                  </span>
                </button>
              );
            })}
          </div>

          {/* todas las sedes activas a la vez; hoy, solo Granada */}
          <div
            className={`mt-5 grid gap-px border border-filete bg-filete ${
              variasSedes ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {sedes.map((s) => {
              const p = precio(s.slug, calidad);
              const href = enlace(s, calidad);
              return (
                <div
                  key={s.slug}
                  className={`sede-${s.slug} flex flex-col gap-3 bg-celda px-4 py-4`}
                >
                  <div>
                    <p className="text-[0.5625rem] uppercase tracking-[0.2em] text-gris">
                      {s.nombre}
                      <span className={`marca-sede marca-sede-${s.slug} ml-1.5 text-blanco`}>
                        ·
                      </span>
                    </p>
                    <p
                      className={`display cifra mt-1 text-[2rem] ${
                        p === null ? "text-gris" : ""
                      }`}
                    >
                      {p !== null ? formatearPrecio(p) : HUECO_PRECIO}
                    </p>
                  </div>
                  {href && (
                    <BotonWhatsapp
                      href={href}
                      variante="linea"
                      etiqueta={`sobre ${reparacion.nombre} en ${s.nombre}`}
                    >
                      WhatsApp
                    </BotonWhatsapp>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-filete pt-4">
            <p className="text-[0.6875rem] text-gris">
              Precio para {modelo.nombre}, IVA incluido.
            </p>
            <Link
              href={`/reparar/${reparacion.slug}`}
              className="rotulo !text-blanco border-b border-borde-vivo pb-0.5 hover:border-blanco"
            >
              Tarifa por modelo
            </Link>
          </div>

          <p className="mt-3 font-mono text-[0.625rem] text-gris">
            /reparar/{reparacion.slug}
          </p>
        </div>
      </div>
    </>
  );
}
