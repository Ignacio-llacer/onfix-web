import type { Metadata } from "next";
import Link from "next/link";
import { CabeceraPagina } from "@/components/CabeceraPagina";
import { articulos } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Averías, mantenimiento y consejos para tu iPhone, escritos desde el taller.",
  alternates: { canonical: "/blog" },
};

export default function Blog() {
  const lista = articulos();

  return (
    <>
      <CabeceraPagina
        titulo="Blog"
        entradilla="Lo que vemos entrar en el taller, explicado sin tecnicismos: qué avería tiene arreglo, cuál no, y cuándo merece la pena."
      />

      <div className="contenedor py-12 md:py-16">
        {lista.length === 0 ? (
          <p className="prosa text-[0.9375rem] leading-relaxed text-apagado">
            Todavía no hay artículos publicados. Los artículos son archivos
            markdown en <code className="text-tinta">content/blog</code>: en
            cuanto haya uno, aparece aquí.
          </p>
        ) : (
          <ul className="max-w-3xl">
            {lista.map((articulo) => (
              <li key={articulo.slug} className="border-b border-filete py-7 first:pt-0">
                <article>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-tenue">
                    {articulo.fechaIso && (
                      <time dateTime={articulo.fechaIso} className="cifra">
                        {articulo.fecha}
                      </time>
                    )}
                    {articulo.sede && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{articulo.sede}</span>
                      </>
                    )}
                    {articulo.borrador && (
                      <span className="rounded border border-dashed border-acento bg-acento-fondo px-1.5 py-0.5 font-mono text-[0.6875rem] text-acento-texto">
                        borrador — no se publica
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-h3">
                    <Link
                      href={`/blog/${articulo.slug}`}
                      className="rounded underline-offset-4 hover:underline"
                    >
                      {articulo.titulo}
                    </Link>
                  </h2>

                  {articulo.resumen && (
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-apagado">
                      {articulo.resumen}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
