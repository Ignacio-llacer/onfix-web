"use client";

/**
 * Selector de modelo y estado para vender un iPhone.
 *
 * No da precio, y es a propósito (decisión D-06): la tasación real depende de
 * cosas que un desplegable no ve —salud de batería, si la pantalla es original,
 * si tiene piezas cambiadas, el mercado de esa semana— y una cifra automática
 * que luego baja en el mostrador quema la confianza. Esto capta, y el precio se
 * cierra por WhatsApp.
 *
 * Tampoco es un formulario: no se envía a ningún sitio y la web no recoge
 * ningún dato personal. Solo construye el mensaje.
 */

import { useId, useState } from "react";
import { BotonWhatsapp } from "./BotonWhatsapp";
import { construirEnlace, rellenar } from "@/lib/mensaje";

export type OpcionModelo = { slug: string; nombre: string; generacion: string | null };
export type SedeVenta = { slug: string; nombre: string; whatsapp: string | null };

/**
 * Tramos de estado.
 *
 * PENDIENTE de confirmar con el taller: son los estados que cualquiera
 * reconoce en su propio móvil, no una escala de tasación. Si Luis trabaja con
 * otros tramos, se cambian aquí.
 */
const ESTADOS = [
  "Como nuevo, sin marcas",
  "Buen estado, algún micro-arañazo",
  "Con marcas de uso visibles",
  "Pantalla o tapa trasera rota",
  "No enciende o tiene otra avería",
] as const;

export function FormularioVenta({
  modelos,
  sedes,
  plantilla,
}: {
  modelos: OpcionModelo[];
  sedes: SedeVenta[];
  plantilla: string | null;
}) {
  const [modelo, setModelo] = useState("");
  const [estado, setEstado] = useState("");
  const idModelo = useId();
  const idEstado = useId();

  const generaciones: { nombre: string; modelos: OpcionModelo[] }[] = [];
  for (const m of modelos) {
    const nombre = m.generacion ? `iPhone ${m.generacion}` : "Otros";
    const grupo = generaciones.find((g) => g.nombre === nombre);
    if (grupo) grupo.modelos.push(m);
    else generaciones.push({ nombre, modelos: [m] });
  }

  const listo = modelo !== "" && estado !== "";
  const nombreModelo = modelos.find((m) => m.slug === modelo)?.nombre ?? "";

  function enlace(sede: SedeVenta) {
    if (!plantilla || !listo) return null;
    return construirEnlace(
      sede.whatsapp,
      rellenar(plantilla, { modelo: nombreModelo, estado: estado.toLowerCase() })
    );
  }

  const claseSelect =
    "mt-2 w-full appearance-none rounded-md border border-filete-fuerte bg-superficie bg-[length:1.1rem] bg-[right_0.9rem_center] bg-no-repeat px-4 py-3 pr-11 text-base";
  const flecha = {
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5.5 7.5 10 12l4.5-4.5' stroke='%235b5f63' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")",
  };

  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={idModelo} className="block text-[0.8125rem] font-medium text-apagado">
            Qué modelo vendes
          </label>
          <select
            id={idModelo}
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            className={claseSelect}
            style={flecha}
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

        <div>
          <label htmlFor={idEstado} className="block text-[0.8125rem] font-medium text-apagado">
            En qué estado está
          </label>
          <select
            id={idEstado}
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
            className={claseSelect}
            style={flecha}
          >
            <option value="">Elige el estado…</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite" className="mt-8">
        {!listo ? (
          <p className="text-[0.9375rem] text-tenue">
            Elige el modelo y el estado y te damos el número del taller que
            prefieras, con los datos ya escritos en el mensaje.
          </p>
        ) : (
          <>
            <p className="text-[0.9375rem] text-apagado">
              Escribe al taller que te venga mejor. Te contestamos con el precio
              que te podemos dar y, si te encaja, lo cerramos allí mismo.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              {sedes.map((sede) => {
                const href = enlace(sede);
                return href ? (
                  <BotonWhatsapp key={sede.slug} href={href} etiqueta={`al taller de ${sede.nombre}`}>
                    {sede.nombre}
                  </BotonWhatsapp>
                ) : null;
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
