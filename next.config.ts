import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hay un package-lock.json suelto en la carpeta de usuario de Windows y
  // Turbopack lo tomaba como raíz del proyecto. Se fija a mano para que no
  // dependa de qué lockfiles haya por encima de este directorio.
  turbopack: {
    root: path.resolve(import.meta.dirname),
  },

  // Exportación estática: `next build` deja la web entera en `out/` como HTML,
  // CSS y JS, que es lo que sirve Cloudflare Pages. No hay servidor.
  //
  // Consecuencia: `redirects()` aquí no funciona con `output: "export"`. Las
  // redirecciones de las URLs del WordPress actual van en `public/_redirects`,
  // que Cloudflare lee directamente. Cada slug que se mueva obliga a añadir su
  // línea allí: el slug es la URL.
  output: "export",
};

export default nextConfig;
