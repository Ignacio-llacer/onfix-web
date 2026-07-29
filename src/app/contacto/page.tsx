import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Contacto: talleres de Madrid y Granada",
  description:
    "Dirección, horario y WhatsApp de los talleres de OnFix en Madrid y en Granada.",
  alternates: { canonical: "/contacto" },
};

export default function Contacto() {
  return (
    <>
      <CabeceraPagina
        titulo="Escríbenos o pásate"
        entradilla="WhatsApp es la vía más rápida: te contesta el taller, no un centro de llamadas. También puedes venir sin cita."
      />

      <Andamio
        fase="FASE 3"
        puntos={[
          "Las dos sedes desde sedes.json: dirección, teléfono, horario, email y mapa.",
          "Un WhatsApp por sede, con el número de ese taller.",
          "Horarios por día: Granada abre sábados y Madrid no, y eso se dice claro.",
          "Datos estructurados LocalBusiness por sede, para el SEO local.",
          "Nada de formulario genérico: el canal es WhatsApp (decisión D-05).",
        ]}
      />
    </>
  );
}
