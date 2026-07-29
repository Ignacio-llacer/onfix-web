import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Precios de reparación de iPhone",
  description:
    "Tarifario de reparación de iPhone por modelo y calidad de repuesto, " +
    "con el precio de nuestros talleres de Madrid y Granada.",
  alternates: { canonical: "/reparar" },
};

export default function Reparar() {
  return (
    <>
      <CabeceraPagina
        titulo="Precios de reparación de iPhone"
        entradilla="Cada reparación con su precio, su plazo y la garantía de cada calidad de repuesto. Los precios de Madrid y Granada no son los mismos: los verás los dos."
      />

      <Andamio
        fase="FASE 2"
        puntos={[
          "Las 15 reparaciones con su «precio desde», calculado del mínimo de las tarifas publicables.",
          "Columnas de Madrid y Granada, las dos en el HTML para que las dos se indexen.",
          "Selector de sede que destaca una columna, recordado con la cookie onfix_sede.",
          "Las reparaciones sin precio publicado no fingen uno: van a WhatsApp.",
          "Aviso de que lo que no sea un iPhone se consulta por WhatsApp.",
        ]}
      />
    </>
  );
}
