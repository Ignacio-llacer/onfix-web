import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hay un package-lock.json suelto en la carpeta de usuario de Windows y
  // Turbopack lo tomaba como raíz del proyecto. Se fija a mano para que no
  // dependa de qué lockfiles haya por encima de este directorio.
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },

  // Las redirecciones de las URLs del WordPress actual entran aquí en cuanto
  // tengamos el listado de direcciones vivas. Cada slug que se mueva obliga a
  // añadir su redirección: el slug es la URL.
  async redirects() {
    return [];
  },
};

export default nextConfig;
