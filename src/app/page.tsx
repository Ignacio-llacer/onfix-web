import Link from "next/link";
import { Andamio } from "@/components/CabeceraPagina";
import { Marcador } from "@/components/Marcador";

/* La home hereda title.default del layout: no define título propio. */

export default function Inicio() {
  return (
    <>
      <section className="border-b border-filete">
        <div className="contenedor py-16 md:py-24">
          <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-acento-texto">
            Madrid · Granada
          </p>
          <h1 className="mt-5 max-w-3xl text-h1">
            Reparamos tu iPhone con el precio por delante.
          </h1>
          <p className="prosa mt-6 text-lg leading-relaxed text-apagado">
            Eliges modelo, reparación y calidad de repuesto, y ves lo que cuesta
            antes de escribirnos. Si tu caso no encaja en la tabla, nos lo
            cuentas por WhatsApp.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/reparar"
              className="inline-flex items-center justify-center rounded-md bg-tinta px-6 py-3.5 font-medium text-lienzo transition-opacity hover:opacity-90"
            >
              Ver precios de reparación
            </Link>
            <Link
              href="/vender-tu-iphone"
              className="inline-flex items-center justify-center rounded-md border border-filete-fuerte px-6 py-3.5 font-medium transition-colors hover:border-tinta"
            >
              Vender tu iPhone
            </Link>
          </div>
        </div>
      </section>

      <Andamio
        fase="FASE 3"
        puntos={[
          "Propuesta de valor de las dos líneas: reparación y compra de iPhone.",
          "Bloque de confianza — taller propio, garantía por calidad de repuesto, diagnóstico gratuito.",
          "Acceso directo a las reparaciones más buscadas con su «precio desde».",
          "Las dos sedes con dirección y horario, desde sedes.json.",
          "Prueba social, cuando haya reseñas reales que enseñar.",
        ]}
      />

      <div className="contenedor max-w-3xl pb-4 text-[0.9375rem] text-apagado">
        <p>
          Datos de credibilidad que faltan para escribir esta página sin
          inventar nada: <Marcador>años de actividad</Marcador>
          <Marcador>número de reparaciones al mes</Marcador>
          <Marcador>reseñas reales y su fuente</Marcador>
        </p>
      </div>
    </>
  );
}
