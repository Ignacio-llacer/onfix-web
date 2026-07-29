/**
 * Tipos de los JSON que genera `npm run tarifario`.
 *
 * Se escriben a mano a propósito, en lugar de inferirlos del JSON: si el
 * exportador cambia la forma de un archivo, esto deja de compilar y el fallo
 * sale en el build en vez de en producción.
 */

export type Calidad = "original" | "premium" | "economica";
export type SedeSlug = "madrid" | "granada";

export const CALIDADES: readonly Calidad[] = ["original", "premium", "economica"];
export const SEDES: readonly SedeSlug[] = ["madrid", "granada"];

/** Precio en euros, o null si esa calidad no tiene precio en esa sede. */
export type PreciosPorCalidad = Record<Calidad, number | null>;

export type Tarifa = {
  id: string;
  modelo: string;
  reparacion: string;
  tiempo: string | null;
  precios: Record<SedeSlug, PreciosPorCalidad>;
  visible: Record<SedeSlug, boolean>;
  /**
   * Ya combina: visible en esa sede + al menos un precio en esa sede + modelo
   * activo. Se usa tal cual. No se recalcula nunca en un componente.
   */
  publicable: Record<SedeSlug, boolean>;
  notas: string | null;
};

export type Modelo = {
  nombre: string;
  slug: string;
  generacion: string | null;
  pantalla: string | null;
  anio: number | null;
  activo: boolean;
};

export type Reparacion = {
  nombre: string;
  slug: string;
  categoria: string | null;
  /** No todas las calidades existen para todas las reparaciones. */
  aplica: Record<Calidad, boolean>;
  tiempo: string | null;
  seo: {
    titulo: string | null;
    descripcion: string | null;
    h1: string | null;
    resumen: string | null;
  };
};

export type Sede = {
  nombre: string;
  slug: string;
  whatsapp: string | null;
  telefono: string | null;
  direccion: string | null;
  horario: string | null;
  mapa: string | null;
  activa: boolean;
  email: string | null;
};

/** Claves de plantillas.json, sacadas del slug de la columna «Contexto». */
export type ClavePlantilla =
  | "reparacion"
  | "reparacion-sin-precio"
  | "otra-marca"
  | "vender-iphone";

export type Plantillas = Partial<Record<ClavePlantilla, string>>;

export type Politicas = {
  calidades: {
    calidad: Calidad;
    etiqueta: string;
    garantiaMeses: number;
    descripcion: string | null;
  }[];
  condiciones: string[];
};
