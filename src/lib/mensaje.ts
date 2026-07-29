/**
 * Relleno de las plantillas de WhatsApp y construcción del enlace.
 *
 * Módulo puro, sin importar ningún JSON, para que lo pueda usar un componente
 * de cliente sin arrastrarse el tarifario entero al navegador. Quien tenga las
 * plantillas se las pasa como argumento.
 */

export type Huecos = {
  reparacion?: string;
  modelo?: string;
  calidad?: string;
  sede?: string;
  precio?: string;
  dispositivo?: string;
  estado?: string;
};

/** Sustituye los {huecos}. Si un hueco no tiene valor, se deja tal cual. */
export function rellenar(plantilla: string, huecos: Huecos): string {
  return plantilla.replace(/\{(\w+)\}/g, (coincidencia, clave: string) => {
    return huecos[clave as keyof Huecos] ?? coincidencia;
  });
}

/**
 * Quita la frase que menciona el precio.
 *
 * Respaldo para si falta la plantilla «Reparación sin precio» en el Sheets. El
 * exportador avisa cuando falta, así que no debería entrar aquí nunca; existe
 * para que, si entra, el cliente no reciba un mensaje diciendo que ha visto en
 * la web un precio que no existe.
 */
export function sinFraseDePrecio(plantilla: string): string {
  return plantilla
    .split(/(?<=\.)\s+/)
    .filter((frase) => !frase.includes("{precio}"))
    .join(" ")
    .trim();
}

export function construirEnlace(whatsapp: string | null, texto: string): string | null {
  if (!whatsapp) return null;
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`;
}

/** Las dos plantillas de reparación, tal como llegan a un componente. */
export type PlantillasReparacion = {
  conPrecio: string | null;
  sinPrecio: string | null;
};

/**
 * El texto del botón que va junto al precio.
 *
 * Con precio usa la plantilla que lo menciona; sin precio, la que no. Es la
 * única decisión de esta función y está aquí para que el servidor y el cliente
 * la tomen igual.
 */
export function textoReparacion(
  plantillas: PlantillasReparacion,
  huecos: Huecos,
  hayPrecio: boolean
): string | null {
  if (hayPrecio) {
    return plantillas.conPrecio ? rellenar(plantillas.conPrecio, huecos) : null;
  }
  if (plantillas.sinPrecio) return rellenar(plantillas.sinPrecio, huecos);
  return plantillas.conPrecio
    ? rellenar(sinFraseDePrecio(plantillas.conPrecio), huecos)
    : null;
}
