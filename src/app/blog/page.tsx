import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Averías, mantenimiento y consejos para tu iPhone, escritos desde el taller.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  return (
    <>
      <CabeceraPagina
        titulo="Blog"
        entradilla="Lo que vemos entrar en el taller, explicado sin tecnicismos: qué avería tiene arreglo, cuál no, y cuándo merece la pena."
      />

      <Andamio
        fase="FASE 3"
        puntos={[
          "Listado leyendo los markdown de content/blog, ordenados por fecha.",
          "Frontmatter: título, fecha, resumen, y sede si el artículo es local.",
          "Sin CMS y sin base de datos: el artículo es un archivo en el repositorio.",
          "Pendiente de decidir: si nace con contenido local (Madrid / Granada) o solo genérico.",
        ]}
      />
    </>
  );
}
