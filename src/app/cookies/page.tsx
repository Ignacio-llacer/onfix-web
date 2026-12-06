import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { variasSedes } from "@/lib/tarifario";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Las cookies que usa onfix.es y para qué sirven.",
  alternates: { canonical: "/cookies" },
};

/**
 * Esta página tiene que enumerar TODAS las cookies que ponga la web.
 *
 * La única que existe es onfix_sede, y solo la escribe el selector de taller,
 * que solo se pinta si hay más de una sede activa. Hoy hay una (Granada), así
 * que la web no pone ninguna cookie. Si se reactiva una segunda sede, la
 * declaración vuelve sola. Si algún día se añade analítica, esto cambia y hay
 * que montar el banner de consentimiento.
 */
export default function Cookies() {
  if (!variasSedes) {
    return (
      <>
        <CabeceraPagina titulo="Cookies" entradilla="Esta web no usa cookies." />
        <div className="contenedor py-12">
          <div className="prosa text-[0.9375rem] leading-relaxed text-gris">
            <p>
              No hay cookies de publicidad, ni de analítica, ni de terceros, ni
              propias. No se comparte nada con nadie y no hace falta que aceptes
              ningún aviso.
            </p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <CabeceraPagina
        titulo="Cookies"
        entradilla="Esta web usa una sola cookie, y es para recordar de qué taller quieres ver los precios."
      />

      <div className="contenedor py-12">
        <div className="prosa text-[0.9375rem] leading-relaxed text-gris">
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
              <tr className="border-b border-borde-vivo">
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
                <td className="py-4 pr-4 align-top text-gris">
                  Funcional, propia
                </td>
                <td className="py-4 pr-4 align-top text-gris">
                  Recuerda de qué taller prefieres ver los precios. Guarda solo
                  el nombre del taller. No identifica a nadie y no se usa para
                  seguirte.
                </td>
                <td className="py-4 align-top text-gris">1 año</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="prosa mt-8 text-[0.9375rem] leading-relaxed text-gris">
          <p>
            Puedes borrarla desde los ajustes de tu navegador. Si lo haces, la
            web te mostrará los precios de todos los talleres sin destacar
            ninguno: no pierdes nada.
          </p>
        </div>
      </div>
    </>
  );
}
