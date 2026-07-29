import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Cabecera } from "@/components/Cabecera";
import { PiePagina } from "@/components/PiePagina";
import { SCRIPT_SEDE } from "@/lib/sede-cliente";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

/**
 * Las dos familias se autoalojan en el build: no hay ni una petición a un
 * dominio externo en tiempo de ejecución, y por tanto no hay salto de
 * maquetación al cargar la fuente.
 *
 * La mono no es decorativa: es la que compone los precios en cifras tabulares.
 */
const sans = Geist({
  subsets: ["latin"],
  variable: "--fuente-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--fuente-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITIO.url),
  // El título de cada página NO lleva la marca: la añade esta plantilla.
  // Los textos SEO del tarifario están escritos contando con esto.
  title: {
    default: "OnFix — Reparación de iPhone en Madrid y Granada",
    template: "%s | OnFix",
  },
  description: SITIO.descripcion,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: SITIO.nombre,
    url: SITIO.url,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#17181a",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${sans.variable} ${mono.variable}`}>
      <head>
        {/* Aplica la sede preferida antes de pintar, para que quien prefiera
            Granada no vea un instante con Madrid resaltado. No toca los
            precios: solo pone un atributo del que tira el CSS. */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_SEDE }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#contenido" className="salto-contenido">
          Saltar al contenido
        </a>

        <Cabecera />

        <main id="contenido" className="flex-1">
          {children}
        </main>

        <PiePagina />
      </body>
    </html>
  );
}
