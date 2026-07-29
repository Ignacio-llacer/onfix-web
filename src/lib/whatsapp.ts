/**
 * Enlaces de WhatsApp, lado servidor.
 *
 * Lee las plantillas de plantillas.json —que salen de la hoja `Sedes` del
 * tarifario, no del código— y delega el relleno en mensaje.ts, que es puro.
 * El texto del mensaje se cambia en el Sheets y se re-exporta.
 *
 * El número es el de la sede: cada taller contesta el suyo.
 */

import plantillasJson from "@/data/plantillas.json";
import { formatearPrecio } from "./formato";
import {
  construirEnlace,
  rellenar,
  textoReparacion,
  type Huecos,
  type PlantillasReparacion,
} from "./mensaje";
import { etiquetaCalidad } from "./tarifario";
import type { Calidad, ClavePlantilla, Plantillas, Sede } from "./tipos";

const plantillas = plantillasJson as Plantillas;

/** Las dos plantillas de reparación, listas para pasarlas a un cliente. */
export const plantillasReparacion: PlantillasReparacion = {
  conPrecio: plantillas["reparacion"] ?? null,
  sinPrecio: plantillas["reparacion-sin-precio"] ?? null,
};

export function mensaje(clave: ClavePlantilla, huecos: Huecos): string | null {
  const plantilla = plantillas[clave];
  return plantilla ? rellenar(plantilla, huecos) : null;
}

/** El enlace del botón que va junto al precio. */
export function enlaceReparacion({
  sede,
  modelo,
  reparacion,
  calidad,
  precio,
}: {
  sede: Sede;
  modelo: string;
  reparacion: string;
  calidad?: Calidad;
  precio?: number | null;
}): string | null {
  const hayPrecio = typeof precio === "number" && calidad !== undefined;

  const texto = textoReparacion(
    plantillasReparacion,
    {
      modelo,
      reparacion: reparacion.toLowerCase(),
      sede: sede.nombre,
      ...(calidad ? { calidad: etiquetaCalidad(calidad).toLowerCase() } : {}),
      ...(hayPrecio ? { precio: formatearPrecio(precio) } : {}),
    },
    hayPrecio
  );

  return texto ? construirEnlace(sede.whatsapp, texto) : null;
}

/** Lo que no sea un iPhone no está en el tarifario y va directo a WhatsApp. */
export function enlaceOtraMarca(sede: Sede, dispositivo: string): string | null {
  const texto = mensaje("otra-marca", { dispositivo });
  return texto ? construirEnlace(sede.whatsapp, texto) : null;
}

/** FASE 3: /vender-tu-iphone. */
export function enlaceVender(sede: Sede, modelo: string, estado: string): string | null {
  const texto = mensaje("vender-iphone", { modelo, estado });
  return texto ? construirEnlace(sede.whatsapp, texto) : null;
}
