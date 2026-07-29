import type { Metadata } from "next";
import { Andamio, CabeceraPagina } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "Quiénes somos y cómo trabajamos en los talleres de OnFix en Madrid y Granada.",
  alternates: { canonical: "/sobre-nosotros" },
};

export default function SobreNosotros() {
  return (
    <>
      <CabeceraPagina
        titulo="Dos talleres, técnicos propios"
        entradilla="Ni intermediarios ni envíos a un laboratorio central: la reparación se hace en el taller donde dejas el móvil."
      />

      <Andamio
        fase="FASE 3"
        puntos={[
          "Quiénes somos, con nombres y funciones reales.",
          "Los dos talleres, con foto real. Nada de fotos de banco de imágenes.",
          "Cómo trabajamos: diagnóstico, prueba antes de entregar, garantía.",
          "Maquinaria: solo lo que de verdad hay en el taller.",
        ]}
      />

      <div className="contenedor max-w-3xl pb-4 text-[0.9375rem] leading-relaxed text-apagado">
        <p>
          Para escribir esta página sin inventar nada hacen falta:{" "}
          <Marcador>año de apertura de cada taller</Marcador>
          <Marcador>nombres y función de los técnicos</Marcador>
          <Marcador>maquinaria real del taller</Marcador>
          <Marcador>fotos de los dos locales</Marcador>
        </p>
      </div>
    </>
  );
}
