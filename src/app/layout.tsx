import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Manrope } from "next/font/google";
import { Cabecera } from "@/components/Cabecera";
import { PiePagina } from "@/components/PiePagina";
import { Revelar } from "@/components/Revelar";
import { SCRIPT_JS, SCRIPT_SEDE } from "@/lib/sede-cliente";
import { variasSedes } from "@/lib/tarifario";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

/**
 * Las dos familias se autoalojan en el build.
 *
 * El diseño las enlazaba desde el CDN de Google, lo que añade dos conexiones a
 * un dominio ajeno antes de poder pintar texto y mete un salto de maquetación
 * en cada carga. Autoalojadas no hay ni una petición externa.
 *
 * Bebas Neue solo tiene mayúsculas y un peso: sirve para titulares grandes y
 * para las cifras de precio, nunca para texto corrido.
 */
const display = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--fuente-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--fuente-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITIO.url),
  // El título de cada página NO lleva la marca: la añade esta plantilla.
  // Los textos SEO del tarifario están escritos contando con esto.
  title: {
    default: "OnFix — Reparación de iPhone en Granada",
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
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    /* El script del <head> añade data-js y data-sede al <html> antes de que
       React hidrate, así que los atributos del servidor y los del cliente no
       coinciden y React lo avisa. Es el precio de aplicar la preferencia antes
       de pintar, y esta es la forma prevista de silenciarlo: afecta solo a los
       atributos de este elemento, no al contenido de la página. */
    <html
      lang="es"
      className={`${sans.variable} ${display.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Antes de pintar: marca que hay JavaScript, que es lo que habilita
            las animaciones de entrada. Sin esa marca la página se ve entera,
            sin animación, en lugar de quedarse en blanco. Si hubiera más de
            una sede activa, aplica también la preferida para que no se vea un
            instante la otra resaltada. */}
        <script
          dangerouslySetInnerHTML={{
            __html: variasSedes ? SCRIPT_JS + SCRIPT_SEDE : SCRIPT_JS,
          }}
        />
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

        {/* Un solo observador para toda la página, y se desconecta al terminar. */}
        <Revelar />
      </body>
    </html>
  );
}
