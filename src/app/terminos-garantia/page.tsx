import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Términos y garantía de las reparaciones",
  description:
    "Qué cubre la garantía de cada calidad de repuesto y en qué condiciones " +
    "se hacen las reparaciones.",
  alternates: { canonical: "/terminos-garantia" },
};

export default function TerminosGarantia() {
  return (
    <>
      <CabeceraPagina
        titulo="Términos y garantía"
        entradilla="Cuánto cubre cada calidad de repuesto, qué entra y qué no."
      />

      <Andamio
        fase="FASE 2"
        puntos={[
          "Meses de garantía por calidad, desde politicas.json — pendientes de rellenar en el Sheets.",
          "Qué es cada calidad de repuesto: los tres textos ya están escritos en la hoja Políticas.",
          "Condiciones generales, también desde el Sheets: qué cubre la garantía, diagnóstico gratuito, PVP con IVA, daño por líquido.",
          "Nada de esto se escribe a mano aquí: sale del tarifario y se actualiza con npm run tarifario.",
        ]}
      />
    </>
  );
}
