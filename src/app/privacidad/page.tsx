import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo tratamos los datos personales en onfix.es.",
  alternates: { canonical: "/privacidad" },
};

export default function Privacidad() {
  return (
    <>
      <CabeceraPagina titulo="Política de privacidad" />

      <div className="contenedor prosa py-12 text-[0.9375rem] leading-relaxed text-apagado">
        <p>
          Texto pendiente de un asesor. Un dato técnico que sí puedo aportar y
          que simplifica bastante este documento:
        </p>
        <p className="mt-5 rounded-md border border-filete bg-superficie px-5 py-4 text-tinta">
          Esta web <strong>no tiene formularios</strong> y{" "}
          <strong>no recoge ningún dato personal</strong>. El contacto sale hacia
          WhatsApp, así que el tratamiento de la conversación ocurre en WhatsApp
          y no aquí. La web tampoco tiene analítica ni píxeles de terceros.
        </p>
        <ul className="mt-6 space-y-3">
          <li>
            Responsable del tratamiento:{" "}
            <Marcador>razón social y datos de contacto</Marcador>
          </li>
          <li>
            <Marcador>base jurídica y plazos de conservación</Marcador>
          </li>
          <li>
            <Marcador>si se usa analítica, cuál y con qué base</Marcador>
          </li>
        </ul>
        <p className="mt-6">
          Si más adelante se añade analítica, este documento y la página de{" "}
          <a href="/cookies" className="text-tinta underline underline-offset-4">
            cookies
          </a>{" "}
          hay que rehacerlos, y hará falta un banner de consentimiento que ahora
          no es necesario.
        </p>
      </div>
    </>
  );
}
