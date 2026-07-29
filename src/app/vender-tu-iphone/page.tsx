import type { Metadata } from "next";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { FormularioVenta } from "@/components/FormularioVenta";
import { Marcador } from "@/components/Marcador";
import { modelos, sedes } from "@/lib/tarifario";
import plantillasJson from "@/data/plantillas.json";
import type { Plantillas } from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Vender tu iPhone: te lo compramos",
  description:
    "Compramos tu iPhone en Madrid y Granada. Dinos el modelo y el estado y " +
    "cerramos el precio por WhatsApp, con la tasación hecha en el taller.",
  alternates: { canonical: "/vender-tu-iphone" },
};

const plantillas = plantillasJson as Plantillas;

export default function VenderTuIphone() {
  return (
    <>
      <CabeceraPagina
        titulo="Te compramos tu iPhone"
        entradilla="Aquí no hay una calculadora que te dé una cifra bonita y luego te la baje en el mostrador. Nos dices el modelo y el estado, lo vemos, y te damos un precio que se sostiene."
      />

      {/* ------------------------------------------------------ el selector */}
      <section className="contenedor py-12 md:py-16">
        <h2 className="text-h2">Empecemos por lo básico</h2>
        <p className="prosa mt-3 text-[0.9375rem] leading-relaxed text-apagado">
          Con esto ya podemos darte un rango por WhatsApp. El precio final se
          cierra cuando vemos el móvil, que es cuando se puede mirar de verdad la
          salud de la batería y si lleva piezas cambiadas.
        </p>

        <div className="mt-8 max-w-2xl">
          <FormularioVenta
            modelos={modelos.map((m) => ({
              slug: m.slug,
              nombre: m.nombre,
              generacion: m.generacion,
            }))}
            sedes={sedes.map((s) => ({
              slug: s.slug,
              nombre: s.nombre,
              whatsapp: s.whatsapp,
            }))}
            plantilla={plantillas["vender-iphone"] ?? null}
          />
        </div>
      </section>

      {/* ------------------------------------------ por qué no hay precio ya */}
      <section className="border-y border-filete bg-hundido">
        <div className="contenedor py-12">
          <h2 className="text-h3">¿Por qué no te doy el precio aquí mismo?</h2>
          <p className="prosa mt-3 text-[0.9375rem] leading-relaxed text-apagado">
            Porque dependería de cosas que un desplegable no puede ver: la salud
            real de la batería, si la pantalla es original o ya se cambió una vez,
            si el Face ID funciona, si tiene humedad dentro. Una web que te da una
            cifra sin saber nada de eso te la va a bajar cuando llegues, y eso es
            justo lo que no queremos hacer.
          </p>
          <p className="prosa mt-4 text-[0.9375rem] leading-relaxed text-apagado">
            En reparación sí publicamos el precio exacto, porque ahí sí lo
            sabemos de antemano. Aquí no, y preferimos decirlo.
          </p>
        </div>
      </section>

      {/* -------------------------------------------------- cómo funciona */}
      <section className="contenedor py-12">
        <h2 className="text-h3">Cómo va</h2>
        <ol className="prosa mt-5 space-y-5">
          {[
            {
              titulo: "Nos escribes",
              texto:
                "Con el modelo y el estado ya puestos en el mensaje. Te contestamos con un rango.",
            },
            {
              titulo: "Lo vemos en el taller",
              texto:
                "Comprobamos batería, pantalla, cámaras y Face ID delante de ti. Sin llevárnoslo a otra sala.",
            },
            {
              titulo: "Te damos el precio final",
              texto:
                "Si te encaja, cerramos ahí mismo. Si no, te vuelves con tu móvil y no ha pasado nada.",
            },
          ].map((paso, i) => (
            <li key={paso.titulo} className="flex gap-4">
              <span
                aria-hidden="true"
                className="cifra mt-0.5 shrink-0 text-[0.8125rem] font-semibold text-acento-texto"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-medium">{paso.titulo}</h3>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-apagado">
                  {paso.texto}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="prosa mt-10 rounded-md border border-filete bg-superficie px-5 py-4">
          <h3 className="text-[0.9375rem] font-medium">Qué traer</h3>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-apagado">
            <Marcador>qué documentación pide el taller: DNI, factura, caja</Marcador>
            <Marcador>si se paga en efectivo, por Bizum o transferencia</Marcador>
          </p>
          <p className="mt-3 text-[0.875rem] leading-relaxed text-tenue">
            Lo que sí conviene: llevar el iPhone con la sesión de iCloud cerrada
            y «Buscar mi iPhone» desactivado. Sin eso no se puede comprar, y es
            lo que más viajes de vuelta provoca.
          </p>
        </div>
      </section>
    </>
  );
}
