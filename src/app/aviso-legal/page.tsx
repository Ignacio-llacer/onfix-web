import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Datos identificativos del titular de onfix.es.",
  alternates: { canonical: "/aviso-legal" },
};

export default function AvisoLegal() {
  return (
    <>
      <CabeceraPagina titulo="Aviso legal" />

      <div className="contenedor prosa py-12 text-[0.9375rem] leading-relaxed text-apagado">
        <p>
          Este texto lo tiene que dar un asesor: es una obligación legal con
          contenido tasado y no es algo que deba redactar yo a mano. Los datos
          que hacen falta son:
        </p>
        <ul className="mt-6 space-y-3">
          <li>
            Titular: <Marcador>razón social o nombre y apellidos</Marcador>
          </li>
          <li>
            <Marcador>NIF o CIF</Marcador>
          </li>
          <li>
            <Marcador>domicilio social</Marcador>
          </li>
          <li>
            <Marcador>datos de contacto y correo electrónico</Marcador>
          </li>
          <li>
            <Marcador>datos de inscripción registral, si procede</Marcador>
          </li>
        </ul>
      </div>
    </>
  );
}
