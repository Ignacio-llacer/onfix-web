import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Las cookies que usa onfix.es y para qué sirven.",
  alternates: { canonical: "/cookies" },
};

/**
 * Esta página tiene que enumerar TODAS las cookies que ponga la web.
 * Ahora mismo hay exactamente una y es funcional, así que no hace falta banner
 * de consentimiento. Si algún día se añade analítica, esto cambia y hay que
 * montar el banner.
 *
 * onfix_sede se implementa en la FASE 2 y ya está documentada aquí para que no
 * se quede sin declarar.
 */
export default function Cookies() {
  return (
    <>
      <CabeceraPagina
        titulo="Cookies"
        entradilla="Esta web usa una sola cookie, y es para recordar de qué taller quieres ver los precios."
      />

      <div className="contenedor py-12">
        <div className="prosa text-[0.9375rem] leading-relaxed text-apagado">
          <p>
            No hay cookies de publicidad, ni de analítica, ni de terceros. No se
            comparte nada con nadie y no hace falta que aceptes ningún aviso.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-[0.9375rem]">
            <caption className="sr-only">
              Cookies utilizadas por onfix.es
            </caption>
            <thead>
              <tr className="border-b border-filete-fuerte">
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Nombre
                </th>
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Tipo
                </th>
                <th scope="col" className="py-3 pr-4 font-semibold">
                  Para qué
                </th>
                <th scope="col" className="py-3 font-semibold">
                  Duración
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-filete">
                <td className="py-4 pr-4 align-top font-mono text-[0.875rem]">
                  onfix_sede
                </td>
                <td className="py-4 pr-4 align-top text-apagado">
                  Funcional, propia
                </td>
                <td className="py-4 pr-4 align-top text-apagado">
                  Recuerda si prefieres ver los precios del taller de Madrid o
                  del de Granada. Guarda solo eso: <code>madrid</code> o{" "}
                  <code>granada</code>. No identifica a nadie y no se usa para
                  seguirte.
                </td>
                <td className="py-4 align-top text-apagado">1 año</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="prosa mt-8 text-[0.9375rem] leading-relaxed text-apagado">
          <p>
            Puedes borrarla desde los ajustes de tu navegador. Si lo haces, la
            web te mostrará los precios de las dos sedes en lugar de destacar
            una: no pierdes nada.
          </p>
        </div>
      </div>
    </>
  );
}
