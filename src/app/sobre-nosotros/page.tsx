import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";
import { horarioAgrupado, interpretarHorario } from "@/lib/horario";
import { sedes } from "@/lib/tarifario";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "Taller propio con técnicos propios en Granada. Cómo trabajamos y por " +
    "qué publicamos los precios.",
  alternates: { canonical: "/sobre-nosotros" },
};

export default function SobreNosotros() {
  return (
    <>
      <CabeceraPagina
        titulo="Un taller, técnicos propios"
        entradilla="Ni intermediarios ni envíos a un laboratorio central: la reparación se hace en el taller donde dejas el móvil, y quien te atiende es quien la hace."
      />

      {/* --------------------------------------------------- cómo trabajamos */}
      <section className="contenedor py-12 md:py-16">
        <h2 className="display text-h2">Cómo trabajamos</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            {
              titulo: "Diagnóstico antes de tocar",
              texto:
                "Primero se comprueba qué falla de verdad. En un puerto de carga o un altavoz, a menudo es suciedad y no la pieza: en ese caso se limpia y se dice, no se cambia.",
            },
            {
              titulo: "Se prueba antes de entregar",
              texto:
                "La reparación no está terminada hasta que se comprueba que funciona lo que se ha cambiado y lo que había alrededor.",
            },
            {
              titulo: "Se dice qué pieza lleva",
              texto:
                "Cada precio del tarifario indica la calidad de repuesto y su garantía. No hay una pieza genérica escondida detrás de un precio único.",
            },
          ].map((item) => (
            <div key={item.titulo}>
              <h3 className="text-[0.9375rem] font-medium">{item.titulo}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-gris">
                {item.texto}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* --------------------------------------- por qué publicamos precios */}
      <section className="border-y border-filete bg-alzado">
        <div className="contenedor py-12">
          <h2 className="display text-h2">Por qué publicamos los precios</h2>
          <div className="prosa mt-4">
            <p className="leading-relaxed text-gris">
              Casi nadie en este sector los publica. Se pide el modelo, se pide el
              teléfono y luego llega una cifra. Eso funciona para quien la da, no
              para quien la recibe.
            </p>
            <p className="mt-4 leading-relaxed text-gris">
              Publicarlos nos obliga a sostenerlos, y a explicar por qué el mismo
              cambio de pantalla cuesta distinto según la pieza.
              Es más trabajo y menos margen de maniobra, pero es la única forma de
              que puedas comparar antes de escribirnos.
            </p>
            <p className="mt-5">
              <Link href="/reparar" className="rounded underline underline-offset-4">
                Ver el tarifario completo
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- el taller */}
      <section className="contenedor py-12 md:py-16">
        <h2 className="display text-h2">
          {sedes.length > 1 ? "Los talleres" : "El taller"}
        </h2>
        <div
          className={`mt-8 grid gap-8 ${
            sedes.length > 1 ? "md:grid-cols-2" : "max-w-2xl"
          }`}
        >
          {sedes.map((sede) => {
            const bloques = horarioAgrupado(interpretarHorario(sede.horario));
            return (
              <div key={sede.slug} className={`sede-${sede.slug} rounded-lg border border-filete p-6`}>
                <h3 className="text-h3">{sede.nombre}</h3>
                {sede.direccion && (
                  <address className="mt-2 not-italic text-[0.9375rem] text-gris">
                    {sede.direccion}
                  </address>
                )}
                {bloques.length > 0 && (
                  <p className="mt-2 text-[0.875rem] text-gris">
                    {bloques[0].dias}: {bloques[0].horas}
                  </p>
                )}

                {/* Sin foto real no se pone ninguna: una imagen de banco de
                    imágenes de un taller que no es el tuyo es peor que un hueco. */}
                <div className="mt-5 flex min-h-32 items-center justify-center rounded-md border border-dashed border-borde-vivo bg-alzado px-4 py-6 text-center">
                  <p className="text-[0.875rem]">
                    <Marcador>foto real del taller de {sede.nombre}</Marcador>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ----------------------------------------------------------- quiénes */}
      <section className="contenedor border-t border-filete py-12">
        <h2 className="display text-h2">Quiénes somos</h2>
        <div className="prosa mt-4">
          <p className="leading-relaxed text-gris">
            Esta parte no la puedo escribir sin datos reales, y un texto inventado
            sobre quiénes sois es exactamente lo que hace que una web parezca una
            plantilla. Hace falta:
          </p>
          <p className="mt-5 leading-relaxed">
            <Marcador>nombres y función de cada persona</Marcador>
            <Marcador>año de apertura del taller</Marcador>
            <Marcador>años de experiencia en reparación</Marcador>
            <Marcador>formación o certificaciones, si las hay</Marcador>
            <Marcador>maquinaria real: estaciones de microsoldadura, laminadora, microscopio…</Marcador>
            <Marcador>número de reparaciones al mes</Marcador>
            <Marcador>reseñas reales y de dónde salen</Marcador>
          </p>
        </div>
      </section>
    </>
  );
}
