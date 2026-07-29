/**
 * Constantes del sitio y estructura de navegación.
 *
 * La navegación vive aquí y no repartida por los componentes: la cabecera, el
 * pie y el sitemap.xml leen de la misma lista, así que no hay forma de que se
 * desincronicen.
 */

export const SITIO = {
  nombre: "OnFix",
  descriptor: "Soluciones que conectan",
  url: "https://onfix.es",
  descripcion:
    "Servicio técnico de iPhone con taller propio en Madrid y Granada. " +
    "Precio por modelo y calidad de repuesto, y WhatsApp para lo que no encaje.",
} as const;

export type Enlace = { href: string; texto: string };

/** Navegación principal. El blog va aquí, no en el pie (decisión D-04). */
export const NAV_PRINCIPAL: readonly Enlace[] = [
  { href: "/reparar", texto: "Reparar" },
  { href: "/vender-tu-iphone", texto: "Vender tu iPhone" },
  { href: "/blog", texto: "Blog" },
  { href: "/sobre-nosotros", texto: "Sobre nosotros" },
  { href: "/contacto", texto: "Contacto" },
];

/** Páginas legales: solo en el pie. */
export const NAV_LEGAL: readonly Enlace[] = [
  { href: "/aviso-legal", texto: "Aviso legal" },
  { href: "/privacidad", texto: "Privacidad" },
  { href: "/cookies", texto: "Cookies" },
  { href: "/terminos-garantia", texto: "Términos y garantía" },
];
