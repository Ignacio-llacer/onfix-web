"use client";

/**
 * Selector de taller.
 *
 * No oculta precios: el HTML lleva siempre las dos sedes. Esto solo marca cuál
 * es «tu taller», para que la columna que te interesa salte a la vista y el
 * botón de WhatsApp principal sea el de ese número.
 *
 * Son radios de verdad dentro de un fieldset con su leyenda, no divs con
 * onClick: así funciona con teclado y un lector de pantalla lo anuncia como el
 * grupo de opciones que es.
 */

import { useEffect, useId, useState } from "react";
import { guardarSedePreferida, leerSedePreferida } from "@/lib/sede-cliente";
import type { SedeSlug } from "@/lib/tipos";

type Props = {
  sedes: { slug: string; nombre: string }[];
  /** `compacto` para la cabecera; `ancho` para dentro del menú móvil. */
  variante?: "compacto" | "ancho";
};

export function SelectorSede({ sedes, variante = "compacto" }: Props) {
  // Arranca en null para que el primer render del cliente coincida con el del
  // servidor. El resaltado visual ya lo ha aplicado el script del <head>.
  const [sede, setSede] = useState<SedeSlug | null>(null);
  const grupo = useId();

  useEffect(() => {
    setSede(leerSedePreferida());
  }, []);

  function elegir(nueva: SedeSlug) {
    setSede(nueva);
    guardarSedePreferida(nueva);
  }

  const ancho = variante === "ancho";

  return (
    <fieldset className={ancho ? "w-full" : ""}>
      <legend
        className={
          ancho
            ? "mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-tenue"
            : "sr-only"
        }
      >
        Tu taller
      </legend>

      <div
        className={`flex rounded-md border border-filete bg-superficie p-0.5 ${
          ancho ? "w-full" : ""
        }`}
      >
        {sedes.map((s) => {
          const activa = sede === s.slug;
          const id = `${grupo}-${s.slug}`;
          return (
            <div key={s.slug} className={ancho ? "flex-1" : ""}>
              <input
                type="radio"
                id={id}
                name={grupo}
                value={s.slug}
                checked={activa}
                onChange={() => elegir(s.slug as SedeSlug)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={`block cursor-pointer rounded px-3 py-1.5 text-center text-[0.8125rem] font-medium transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--foco)] ${
                  activa
                    ? "bg-tinta text-lienzo"
                    : "text-apagado hover:text-tinta"
                } ${ancho ? "py-2.5 text-[0.9375rem]" : ""}`}
              >
                {s.nombre}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
