import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

/**
 * Landing por tipo de reparación.
 *
 * FASE 2: generateStaticParams sale de reparaciones.json y el metadata de
 * seo.titulo / seo.descripcion, que ya están escritos en el Sheets. Hasta que
 * exista src/data no hay catálogo del que sacar los slugs, así que de momento
 * la ruta se resuelve con el parámetro tal cual.
 *
 * El título NO llevará la marca: la pone title.template del layout raíz.
 */

type Props = { params: Promise<{ reparacion: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reparacion } = await params;
  return {
    title: reparacion,
    alternates: { canonical: `/reparar/${reparacion}` },
    // FASE 2: noindex mientras esta reparación no tenga ningún precio
    // publicable en ninguna sede. Se deriva del dato, no de una bandera.
    robots: { index: false, follow: true },
  };
}

export default async function Reparacion({ params }: Props) {
  const { reparacion } = await params;

  return (
    <>
      <CabeceraPagina
        titulo={
          <>
            Reparación:{" "}
            <span className="font-mono text-[0.7em] text-apagado">
              {reparacion}
            </span>
          </>
        }
        entradilla="El H1, la entradilla y el metadata de esta página salen de los textos SEO del tarifario, que ya están escritos."
      />

      <Andamio
        fase="FASE 2"
        puntos={[
          "H1, entradilla y metadata desde seo.* de reparaciones.json.",
          "generateStaticParams sobre los 15 slugs: página estática, sin consultas.",
          "Selector de modelo con los 29 modelos activos.",
          "Precio exacto solo de las calidades con aplica: true, y su garantía.",
          "Columnas de Madrid y Granada, con la sede preferida destacada.",
          "Botón de WhatsApp con modelo, reparación, calidad y sede ya escritos.",
          "noindex automático mientras no haya ningún precio publicable.",
        ]}
      />
    </>
  );
}
