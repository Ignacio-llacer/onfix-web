/**
 * Geometría del despiece.
 *
 * Dice, por cada reparación, en qué capa está la pieza, cuánto hay que
 * acercarse y qué rectángulos se iluminan. Vive aparte del componente porque
 * es un dato, no una vista, y porque así el servidor puede pasar solo la
 * entrada que toca en vez de las quince.
 *
 * Las claves son los slugs reales de `reparaciones.json`. Si el Sheets añade
 * una reparación y aquí no hay entrada, la página funciona igual: se enseña el
 * aparato entero sin resaltar nada. Mejor eso que romperse.
 *
 * El dibujo es un esquema, no un iPhone: silueta genérica de smartphone. Un
 * render reconocible del producto de Apple es imagen comercial suya, y esta es
 * la web de un taller independiente.
 */

export type Capa = "frente" | "interior" | "dorso";

/** [x, y, ancho, alto, radio] en el sistema del SVG, que es 150 × 340. */
export type Forma = [number, number, number, number, number];

export type Vista = {
  capa: Capa;
  /** 1 = aparato entero. Por encima, se acerca a la pieza. */
  zoom: number;
  formas: Forma[];
  /** Lo que se lee en el rótulo del visor. */
  nota: string;
};

export const VISTAS: Record<string, Vista> = {
  "pantalla-completa": {
    capa: "frente", zoom: 1.02, formas: [[7, 7, 136, 326, 20]],
    nota: "Vista frontal · módulo completo",
  },
  "pantalla-laminado": {
    capa: "frente", zoom: 1.02, formas: [[11, 11, 128, 318, 18]],
    nota: "Vista frontal · solo el cristal",
  },
  bateria: {
    capa: "interior", zoom: 1.3, formas: [[22, 104, 106, 160, 10]],
    nota: "Interior · celda",
  },
  "tapa-trasera": {
    capa: "dorso", zoom: 1.02, formas: [[2, 2, 146, 336, 25]],
    nota: "Vista trasera · cristal",
  },
  chasis: {
    capa: "dorso", zoom: 0.94, formas: [[0, 0, 150, 340, 26]],
    nota: "Vista trasera · marco completo",
  },
  "camara-principal": {
    capa: "dorso", zoom: 2, formas: [[18, 16, 66, 66, 20]],
    nota: "Trasera · módulo de cámara",
  },
  // El gran angular y el teleobjetivo son las dos lentes, no el módulo entero.
  "camara-angular-tele": {
    capa: "dorso", zoom: 2.2, formas: [[27, 25, 22, 22, 11], [53, 51, 22, 22, 11]],
    nota: "Trasera · lentes secundarias",
  },
  "camara-frontal": {
    capa: "frente", zoom: 2.4, formas: [[78, 15, 17, 17, 8]],
    nota: "Frontal · sensor superior",
  },
  "cristal-lente-camara": {
    capa: "dorso", zoom: 2.6, formas: [[27, 25, 22, 22, 11], [53, 51, 22, 22, 11]],
    nota: "Trasera · cristal protector",
  },
  "puerto-carga": {
    capa: "interior", zoom: 2, formas: [[52, 304, 46, 20, 9]],
    nota: "Interior · borde inferior",
  },
  "altavoz-inferior": {
    capa: "interior", zoom: 1.9, formas: [[12, 302, 38, 28, 9], [100, 302, 38, 28, 9]],
    nota: "Interior · rejillas inferiores",
  },
  auricular: {
    capa: "frente", zoom: 2.4, formas: [[57, 17, 22, 13, 6]],
    nota: "Frontal · borde superior",
  },
  botones: {
    capa: "interior", zoom: 1.7,
    formas: [[-2, 84, 10, 30, 4], [-2, 120, 10, 44, 4], [142, 108, 10, 50, 4]],
    nota: "Interior · flex de botones",
  },
  "taptic-engine": {
    capa: "interior", zoom: 2, formas: [[28, 276, 56, 22, 7]],
    nota: "Interior · Taptic Engine",
  },
  "bandeja-sim": {
    capa: "interior", zoom: 2.2, formas: [[-2, 194, 16, 34, 5]],
    nota: "Interior · lateral derecho",
  },
};

export const VISTA_NEUTRA: Vista = {
  capa: "dorso",
  zoom: 1,
  formas: [],
  nota: "Sin selección",
};

export function getVista(slug: string | null): Vista {
  return (slug && VISTAS[slug]) || VISTA_NEUTRA;
}
