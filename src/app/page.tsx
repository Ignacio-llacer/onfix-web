import Link from "next/link";
import { BotonWhatsapp } from "@/components/BotonWhatsapp";
import { Marcador } from "@/components/Marcador";
import {
  Tarifario,
  type ItemReparacion,
  type Publicados,
} from "@/components/despiece/Tarifario";
import { horarioAgrupado, interpretarHorario } from "@/lib/horario";
import {
  calidadesAplicables,
  etiquetaCalidad,
  garantiaCorta,
  getTarifa,
  modelos,
  precioDesde,
  reparaciones,
  sedes,
  textoGarantia,
  tienePrecioPublicado,
} from "@/lib/tarifario";
import { CALIDADES, type SedeSlug } from "@/lib/tipos";
import { enlaceOtraMarca, plantillasReparacion } from "@/lib/whatsapp";

/* La home hereda title.default del layout: no define título propio. */

/**
 * Nombre corto para el índice, que es una columna estrecha.
 *
 * Quita el paréntesis final y corta en la primera barra, pero CONSERVA lo que
 * va tras la raya: sin eso, «Pantalla (cambio completo)» y «Pantalla — cambio
 * de cristal (laminado)» se quedaban las dos en «Pantalla» y en el índice
 * aparecían dos entradas idénticas.
 *
 * PENDIENTE: esto lo resolvería bien una columna «Nombre corto» en la hoja
 * `Reparaciones`, que es donde vive el nombre de cada reparación.
 */
function corto(nombre: string): string {
  return nombre
    .replace(/\s*\([^)]*\)\s*$/, "")
    .split("/")[0]
    .trim()
    .replace(/\s*—\s*/, " · ");
}

export default function Inicio() {
  const items: ItemReparacion[] = reparaciones.map((r) => ({
    slug: r.slug,
    nombre: r.nombre,
    corto: corto(r.nombre),
    categoria: r.categoria ?? "Otras",
    tiempo: r.tiempo,
    resumen: r.seo.resumen,
    calidades: calidadesAplicables(r).map((clave) => ({
      clave,
      etiqueta: etiquetaCalidad(clave),
      garantia: garantiaCorta(clave),
    })),
    // Solo las sedes activas: una inactiva se queda en null y no viaja precio.
    desde: {
      madrid: sedes.some((s) => s.slug === "madrid") ? precioDesde(r.slug, "madrid") : null,
      granada: sedes.some((s) => s.slug === "granada") ? precioDesde(r.slug, "granada") : null,
    },
  }));

  /* Solo viajan al navegador las tarifas con algún precio publicado. Lo que no
     está aquí es «a consultar» y no necesita dato: hoy es 1 fila de 435. */
  const publicados: Publicados = {};
  for (const m of modelos) {
    for (const r of reparaciones) {
      const t = getTarifa(m.slug, r.slug);
      if (!t) continue;
      const fila: Publicados[string] = { madrid: {}, granada: {} };
      let hay = false;
      for (const sede of sedes.map((s) => s.slug as SedeSlug)) {
        if (!t.publicable[sede]) continue;
        for (const c of CALIDADES) {
          const p = t.precios[sede][c];
          if (p !== null) {
            fila[sede][c] = p;
            hay = true;
          }
        }
      }
      if (hay) publicados[`${m.slug}--${r.slug}`] = fila;
    }
  }

  /* Con qué modelo arranca el explorador.
     El más nuevo que tenga precio para la primera reparación; si ninguno lo
     tiene, el más nuevo a secas. Sin esto arrancaba en el iPhone 16 Pro Max,
     que todavía no tiene precio, y lo primero que veía un visitante eran seis
     «a consultar» en lugar del tarifario funcionando. */
  const primeraRep = reparaciones[0]?.slug ?? "";
  const modeloInicial =
    modelos.find((m) => publicados[`${m.slug}--${primeraRep}`])?.slug ??
    modelos[0]?.slug ??
    "";

  const conPrecio = reparaciones.filter((r) => tienePrecioPublicado(r.slug)).length;
  const otraMarca = sedes[0] ? enlaceOtraMarca(sedes[0], "dispositivo") : null;
  const vender = sedes[0] ? enlaceOtraMarca(sedes[0], "iPhone") : null;

  return (
    <>
      {/* ==================================================== hero + tarifario */}
      <section className="contenedor pb-16 pt-14 md:pb-24 md:pt-20">
        <div data-revelar className="inline-flex items-center gap-2.5 border border-borde-vivo px-3.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-blanco" aria-hidden="true" />
          <span className="rotulo !text-blanco">
            {conPrecio === 0
              ? "Tarifario en publicación"
              : conPrecio === 1
                ? "1 reparación con precio publicado"
                : `${conPrecio} reparaciones con precio publicado`}
          </span>
        </div>

        <h1 data-revelar className="display mt-7 max-w-[18ch] text-display">
          Reparamos iPhone con el precio a la vista
        </h1>

        <p data-revelar className="prosa mt-6 text-[1.0625rem] leading-relaxed text-gris">
          Taller propio en Granada. Eliges reparación, modelo y calidad de
          repuesto, y ves lo que cuesta antes de escribirnos.
        </p>

        <div data-revelar className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/reparar" className="boton boton-solido">
            Ver el tarifario
          </Link>
          {otraMarca && (
            <BotonWhatsapp href={otraMarca} variante="solido">
              Escribir al taller
            </BotonWhatsapp>
          )}
          <span className="text-[0.75rem] text-gris">
            Diagnóstico gratuito y sin compromiso.
          </span>
        </div>

        <div className="mt-12">
          <Tarifario
            reparaciones={items}
            modelos={modelos.map((m) => ({ slug: m.slug, nombre: m.nombre }))}
            sedes={sedes.map((s) => ({
              slug: s.slug as SedeSlug,
              nombre: s.nombre,
              whatsapp: s.whatsapp,
            }))}
            publicados={publicados}
            plantillas={plantillasReparacion}
            modeloInicial={modeloInicial}
          />
        </div>

        <div className="mt-8 flex flex-wrap justify-between gap-6 border-t border-filete pt-6">
          <p className="max-w-[62ch] text-[0.75rem] leading-relaxed text-gris">
            Original (1 año): pieza Apple genuina o de desmontaje original;
            conserva True Tone, Face ID y el dato de salud de batería.
            Compatible premium (6 meses): pieza no Apple de gama alta, imagen y
            tacto prácticamente equivalentes. Compatible económica (3 meses):
            pieza de entrada, funciona correctamente, puede haber diferencias de
            brillo o color.
          </p>
          <p className="max-w-[34ch] text-[0.75rem] leading-relaxed text-gris">
            Solo iPhone en tarifa, desde el X y el 11. ¿Otra marca o
            dispositivo?{" "}
            {otraMarca && (
              <a
                href={otraMarca}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-borde-vivo text-blanco"
              >
                Escríbenos por WhatsApp
              </a>
            )}{" "}
            y te decimos si podemos ayudarte.
          </p>
        </div>
      </section>

      {/* ============================================================ vender */}
      <section className="border-t border-filete">
        <div className="contenedor grid gap-14 py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:items-center md:py-24">
          <div data-revelar>
            <p className="rotulo">Segunda línea</p>
            <h2 className="display mt-3.5 text-h2">Compramos tu iPhone</h2>
            <p className="mt-6 max-w-[54ch] leading-relaxed text-gris">
              Tasación hecha en el taller, no una estimación automática. Aquí no
              hay una calculadora que te dé una cifra bonita y luego te la baje
              en el mostrador: lo vemos, te decimos qué pagamos y por qué.
            </p>

            <ol className="mt-8 grid gap-px border border-filete bg-filete sm:grid-cols-3">
              {[
                "Nos mandas el modelo y el estado por WhatsApp",
                "Te damos un rango en el momento",
                "Lo revisamos y cerramos el precio final",
              ].map((paso, i) => (
                <li key={paso} className="bg-negro p-5">
                  <span className="display text-[1.75rem]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-gris">
                    {paso}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/vender-tu-iphone" className="boton boton-solido">
                Cómo funciona
              </Link>
              {vender && (
                <BotonWhatsapp href={vender} variante="linea">
                  Tasar por WhatsApp
                </BotonWhatsapp>
              )}
            </div>
          </div>

          <div
            data-revelar
            className="flex aspect-[4/5] items-end border border-borde-vivo bg-[repeating-linear-gradient(135deg,#050505_0_9px,#0c0e10_9px_18px)] p-5"
          >
            <span className="font-mono text-[0.75rem] text-gris">
              [FOTO: iPhone sobre la bandeja de tasación]
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================ taller */}
      <section className="border-t border-filete">
        <div className="contenedor py-16 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h2 data-revelar className="display text-h2">
              El taller
            </h2>
            <p className="max-w-[44ch] text-[0.875rem] leading-relaxed text-gris">
              Banco propio en Granada: la reparación se hace donde dejas el
              móvil, sin intermediarios ni envíos a un laboratorio central.{" "}
              <Marcador>maquinaria real del taller</Marcador>
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div
              data-revelar
              className="flex min-h-[15rem] md:min-h-[26rem] items-end border border-borde-vivo bg-[repeating-linear-gradient(135deg,#050505_0_9px,#0c0e10_9px_18px)] p-5 md:col-span-2"
            >
              <span className="font-mono text-[0.75rem] text-gris">
                [FOTO: banco de trabajo]
              </span>
            </div>
            <div data-revelar className="grid min-h-[15rem] md:min-h-[26rem] gap-4">
              {["[FOTO: detalle de reparación]", "[FOTO: fachada del taller]"].map((f) => (
                <div
                  key={f}
                  className="flex items-end border border-borde-vivo bg-[repeating-linear-gradient(135deg,#050505_0_9px,#0c0e10_9px_18px)] p-5"
                >
                  <span className="font-mono text-[0.75rem] text-gris">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-10 grid gap-8 border-t border-filete pt-8 ${
              sedes.length > 1 ? "sm:grid-cols-2" : ""
            }`}
          >
            {sedes.map((sede) => {
              const bloques = horarioAgrupado(interpretarHorario(sede.horario));
              return (
                <div key={sede.slug} className={`sede-${sede.slug} px-4 py-3`}>
                  <h3 className="display text-[1.5rem]">
                    {sede.nombre}
                    <span
                      className={`marca-sede marca-sede-${sede.slug} ml-2 border border-borde-vivo px-1.5 py-0.5 align-middle font-sans text-[0.5625rem] font-semibold tracking-[0.16em] text-gris`}
                    >
                      tu taller
                    </span>
                  </h3>
                  {sede.direccion && (
                    <address className="mt-1.5 not-italic text-[0.875rem] text-gris">
                      {sede.direccion}
                    </address>
                  )}
                  {bloques[0] && (
                    <p className="cifra mt-1 text-[0.8125rem] text-gris">
                      {bloques[0].dias}: {bloques[0].horas}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ equipo */}
      <section className="border-t border-filete">
        <div className="contenedor py-16 md:py-24">
          <h2 data-revelar className="display text-h2">
            Equipo y experiencia
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <p className="leading-relaxed text-gris">
              Técnicos propios. La reparación la hace quien te atiende, y se
              prueba delante de ti antes de entregártela.
            </p>
            <p className="leading-relaxed">
              <span className="text-gris">
                Para cerrar esta sección sin inventar nada hacen falta:
              </span>{" "}
              <Marcador>años</Marcador>
              <Marcador>nº reseñas</Marcador>
              <Marcador>nombres y función del equipo</Marcador>
              <Marcador>nº de reparaciones al mes</Marcador>
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================== cierre */}
      <section className="border-t border-filete">
        <div className="contenedor py-20 text-center md:py-28">
          <h2 data-revelar className="display mx-auto max-w-[16ch] text-h2">
            ¿Te lo miramos?
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] leading-relaxed text-gris">
            Cuéntanos qué le pasa y te decimos si tiene arreglo, cuánto cuesta y
            cuándo lo tienes. Sin cita y sin compromiso.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            {sedes.map((sede) => {
              const href = enlaceOtraMarca(sede, "iPhone");
              return href ? (
                <BotonWhatsapp
                  key={sede.slug}
                  href={href}
                  etiqueta={`al taller de ${sede.nombre}`}
                >
                  {sedes.length > 1 ? sede.nombre : "Escríbenos por WhatsApp"}
                </BotonWhatsapp>
              ) : null;
            })}
          </div>
        </div>
      </section>
    </>
  );
}
