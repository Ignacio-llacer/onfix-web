import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonWhatsapp } from "@/components/BotonWhatsapp";
import { PrecioPorModelo, type FilaModelo } from "@/components/PrecioPorModelo";
import { TablaPrecios } from "@/components/TablaPrecios";
import {
  calidadesAplicables,
  condiciones,
  etiquetaCalidad,
  getReparacion,
  getTarifa,
  modelos,
  modelosConPrecio,
  reparaciones,
  sedes,
  textoGarantia,
  tienePrecioPublicado,
} from "@/lib/tarifario";
import { CALIDADES, type SedeSlug } from "@/lib/tipos";
import { enlaceOtraMarca, plantillasReparacion } from "@/lib/whatsapp";

type Props = { params: Promise<{ reparacion: string }> };

/** Las 15 landings se prerenderizan: no hay consultas en tiempo de petición. */
export function generateStaticParams() {
  return reparaciones.map((r) => ({ reparacion: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { reparacion: slug } = await params;
  const reparacion = getReparacion(slug);
  if (!reparacion) return {};

  // El título viene del Sheets y NO lleva la marca: la añade title.template
  // del layout raíz. Si algún día falta, se cae al nombre de la reparación
  // antes que dejar la pestaña vacía.
  const hayPrecio = tienePrecioPublicado(slug);

  return {
    title: reparacion.seo.titulo ?? reparacion.nombre,
    description: reparacion.seo.descripcion ?? undefined,
    alternates: { canonical: `/reparar/${slug}` },
    // Mientras esta reparación no tenga ni un precio publicado, la página
    // promete un precio por modelo que no puede dar. Se deja fuera del índice
    // y vuelve a entrar sola en cuanto Luis rellene una fila: la condición sale
    // del dato, no de una bandera que alguien tenga que acordarse de quitar.
    robots: hayPrecio
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export default async function PaginaReparacion({ params }: Props) {
  const { reparacion: slug } = await params;
  const reparacion = getReparacion(slug);
  if (!reparacion) notFound();

  const calidades = calidadesAplicables(reparacion).map((clave) => ({
    clave,
    etiqueta: etiquetaCalidad(clave),
    garantia: textoGarantia(clave),
  }));

  // Se ofrecen los 29 modelos activos, no solo los que tienen precio: un modelo
  // sin precio publicado sigue teniendo su camino a WhatsApp. Eso es lo que
  // permite lanzar con casi todo el tarifario pendiente.
  const filas: FilaModelo[] = modelos.map((m) => {
    const t = getTarifa(m.slug, slug);
    const vacios = { original: null, premium: null, economica: null };
    // Solo viajan al navegador los precios de las sedes activas: los de una
    // sede inactiva no se pintan y no tienen por qué estar en la página.
    const activa = (sede: SedeSlug) => !!t && sedes.some((s) => s.slug === sede);
    return {
      slug: m.slug,
      nombre: m.nombre,
      generacion: m.generacion,
      precios: {
        madrid: activa("madrid") ? t!.precios.madrid : vacios,
        granada: activa("granada") ? t!.precios.granada : vacios,
      },
      publicable: {
        madrid: activa("madrid") && t!.publicable.madrid,
        granada: activa("granada") && t!.publicable.granada,
      },
    };
  });

  const conPrecio = modelosConPrecio(slug);
  const otraMarca = sedes[0] ? enlaceOtraMarca(sedes[0], "dispositivo") : null;

  return (
    <>
      {/* ------------------------------------------------------ encabezado */}
      <div className="border-b border-filete">
        <div className="contenedor py-12 md:py-16">
          <nav aria-label="Migas de pan" className="text-[0.8125rem] text-gris">
            <Link href="/reparar" className="rounded underline-offset-4 hover:underline">
              Reparaciones
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            <span>{reparacion.nombre}</span>
          </nav>

          <h1 className="mt-5 max-w-3xl text-h1">
            {reparacion.seo.h1 ?? reparacion.nombre}
          </h1>

          {reparacion.seo.resumen && (
            <p className="prosa mt-6 text-lg leading-relaxed text-gris">
              {reparacion.seo.resumen}
            </p>
          )}

          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-[0.9375rem]">
            {reparacion.tiempo && (
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
                  Tiempo en taller
                </dt>
                <dd className="mt-1">{reparacion.tiempo}</dd>
              </div>
            )}
            <div>
              <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
                Calidades disponibles
              </dt>
              <dd className="mt-1">
                {calidades.map((c) => c.etiqueta).join(" · ")}
              </dd>
            </div>
          </dl>

          {/* Cuando una reparación tiene una sola calidad, hay un motivo
              técnico y merece decirse en lugar de dejar al cliente
              preguntándose por qué no puede elegir. */}
          {calidades.length === 1 && (
            <p className="prosa mt-6 rounded-md border border-filete bg-alzado px-4 py-3 text-[0.875rem] leading-relaxed text-gris">
              Esta reparación existe solo en{" "}
              <strong className="font-medium text-blanco">
                {calidades[0].etiqueta.toLowerCase()}
              </strong>
              . No es una limitación de stock: es la única forma en la que esta
              pieza se sustituye.
            </p>
          )}
        </div>
      </div>

      {/* ---------------------------------------------------------- precio */}
      <section className="contenedor py-12 md:py-16">
        <h2 className="display text-h2">¿Cuánto cuesta en tu iPhone?</h2>
        <p className="prosa mt-3 text-[0.9375rem] leading-relaxed text-gris">
          El precio depende del modelo y de la calidad del repuesto. Elige el
          tuyo y lo ves al momento.
        </p>

        <div className="mt-8">
          <PrecioPorModelo
            reparacionNombre={reparacion.nombre}
            tiempo={reparacion.tiempo}
            calidades={calidades}
            modelos={filas}
            sedes={sedes.map((s) => ({
              slug: s.slug as SedeSlug,
              nombre: s.nombre,
              whatsapp: s.whatsapp,
            }))}
            plantillas={plantillasReparacion}
          />
        </div>
      </section>

      {/* ------------------------------------------------- tabla completa
          Renderizada en el servidor y presente en el HTML sin JavaScript: es
          la versión que ve un rastreador y la que funciona si el selector no
          carga. Dentro de un <details> para no duplicar visualmente lo de
          arriba, pero el contenido está en el DOM igual. */}
      {conPrecio.length > 0 && (
        <section className="border-y border-filete bg-alzado">
          <div className="contenedor py-10">
            <details className="group">
              <summary className="cursor-pointer list-none rounded font-medium marker:content-none">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="text-gris transition-transform group-open:rotate-90"
                  >
                    ▸
                  </span>
                  Tabla completa de precios ({conPrecio.length}{" "}
                  {conPrecio.length === 1 ? "modelo" : "modelos"} con precio
                  publicado)
                </span>
              </summary>
              <div className="mt-6">
                <TablaPrecios
                  reparacion={reparacion}
                  calidades={calidadesAplicables(reparacion)}
                  modelos={conPrecio}
                />
              </div>
            </details>

            {conPrecio.length < modelos.length && (
              <p className="mt-5 text-[0.875rem] leading-relaxed text-gris">
                Faltan {modelos.length - conPrecio.length} modelos por publicar.
                Están todos en el selector de arriba y se consultan por
                WhatsApp; aparecerán aquí con su precio en cuanto lo cerremos.
              </p>
            )}
          </div>
        </section>
      )}

      {/* --------------------------------------------------- no es un iPhone */}
      <section className="contenedor flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
        <div className="prosa">
          <h2 className="text-h3">¿Tu caso no encaja?</h2>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-gris">
            Si no es un iPhone, si el modelo es anterior al X, o si sospechas
            que hay más de una avería, escríbenos y lo miramos. El diagnóstico
            es gratuito.
          </p>
        </div>
        {otraMarca && (
          <BotonWhatsapp href={otraMarca}>Escribir al taller</BotonWhatsapp>
        )}
      </section>

      {/* ------------------------------------------------------- condiciones */}
      {condiciones.length > 0 && (
        <div className="contenedor border-t border-filete py-10">
          <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
            Condiciones
          </h2>
          <ul className="prosa mt-4 space-y-2.5 text-[0.875rem] leading-relaxed text-gris">
            {condiciones.map((condicion) => (
              <li key={condicion} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-2.5 shrink-0 bg-borde-vivo"
                />
                <span>{condicion}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[0.875rem] text-gris">
            Garantía por calidad:{" "}
            {CALIDADES.filter((c) => reparacion.aplica[c])
              .map((c) => `${etiquetaCalidad(c).toLowerCase()}, ${textoGarantia(c)}`)
              .join(" · ")}
            .
          </p>
        </div>
      )}
    </>
  );
}
