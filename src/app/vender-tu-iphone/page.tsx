import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Vender tu iPhone: te lo compramos",
  description:
    "Compramos tu iPhone en Madrid y Granada. Nos dices modelo y estado y " +
    "cerramos el precio por WhatsApp, con la tasación hecha de verdad.",
  alternates: { canonical: "/vender-tu-iphone" },
};

export default function VenderTuIphone() {
  return (
    <>
      <CabeceraPagina
        titulo="Te compramos tu iPhone"
        entradilla="Aquí no hay una calculadora que te dé una cifra y luego te la baje en el mostrador. Nos dices el modelo y el estado, y cerramos el precio por WhatsApp."
      />

      <Andamio
        fase="FASE 3"
        puntos={[
          "Selector de modelo, desde modelos.json.",
          "Selector de estado del dispositivo — hay que definir los tramos con el taller.",
          "Sin precio automático: la tasación real es más granular que un selector (decisión D-06).",
          "Cierre en WhatsApp con la plantilla «Vender iPhone», que ya está escrita en el Sheets.",
          "Qué hace falta traer: cargador, caja, factura. Pendiente de confirmar con el taller.",
        ]}
      />
    </>
  );
}
