import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

/**
 * Artículo del blog.
 *
 * FASE 3: generateStaticParams a partir de los archivos de content/blog, y el
 * metadata del frontmatter. Aquí es donde entrará el parser de markdown, que
 * es la única dependencia nueva que va a hacer falta.
 */

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug,
    alternates: { canonical: `/blog/${slug}` },
    robots: { index: false, follow: true },
  };
}

export default async function Articulo({ params }: Props) {
  const { slug } = await params;

  return (
    <>
      <CabeceraPagina
        titulo={
          <span className="font-mono text-[0.6em] text-apagado">{slug}</span>
        }
      />

      <Andamio
        fase="FASE 3"
        puntos={[
          "Contenido desde content/blog/[slug].md.",
          "generateStaticParams a partir de los archivos existentes.",
          "Metadata desde el frontmatter, sin la marca en el título.",
          "Enlace a la reparación relacionada, cuando el artículo hable de una.",
        ]}
      />
    </>
  );
}
