import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articulos, getArticulo } from "@/lib/blog";
import { getReparacion } from "@/lib/tarifario";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  const slugs = articulos().map((a) => ({ slug: a.slug }));
  // Con `output: "export"`, Next rechaza una ruta dinámica que no genera
  // ninguna página. Mientras no haya artículos publicados (solo borradores),
  // se genera un marcador que cae en notFound() más abajo.
  return slugs.length > 0 ? slugs : [{ slug: "_sin-articulos" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const articulo = getArticulo(slug);
  if (!articulo) return {};

  return {
    // Sin la marca: la añade title.template del layout raíz.
    title: articulo.titulo,
    description: articulo.resumen ?? undefined,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: articulo.titulo,
      description: articulo.resumen ?? undefined,
      publishedTime: articulo.fechaIso || undefined,
    },
    // Un borrador solo se ve en desarrollo, pero si alguna vez se colara en
    // producción, mejor que no lo indexe nadie.
    ...(articulo.borrador ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function Articulo({ params }: Props) {
  const { slug } = await params;
  const articulo = getArticulo(slug);
  if (!articulo) notFound();

  const reparacion = articulo.reparacion ? getReparacion(articulo.reparacion) : undefined;

  return (
    <article className="contenedor py-12 md:py-16">
      <div className="mx-auto max-w-[42rem]">
        <nav aria-label="Migas de pan" className="text-[0.8125rem] text-gris">
          <Link href="/blog" className="rounded underline-offset-4 hover:underline">
            Blog
          </Link>
        </nav>

        <header className="mt-5">
          <h1 className="display text-h1">{articulo.titulo}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] text-gris">
            {articulo.fechaIso && (
              <time dateTime={articulo.fechaIso} className="cifra">
                {articulo.fecha}
              </time>
            )}
            {articulo.borrador && (
              <span className="rounded border border-dashed border-borde-vivo bg-alzado px-1.5 py-0.5 font-mono text-[0.6875rem] text-gris">
                borrador — no se publica
              </span>
            )}
          </div>
          {articulo.resumen && (
            <p className="mt-6 text-lg leading-relaxed text-gris">
              {articulo.resumen}
            </p>
          )}
        </header>

        {/* El HTML sale de marked en tiempo de build. Los estilos van aquí y no
            con un plugin de tipografía: son cinco reglas y así no hay una
            dependencia más que mantener. */}
        <div
          className="contenido-articulo mt-10"
          dangerouslySetInnerHTML={{ __html: articulo.html }}
        />

        {reparacion && (
          <aside className="mt-12 rounded-lg border border-filete bg-alzado px-6 py-6">
            <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
              Precio de esta reparación
            </h2>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-gris">
              El precio de {reparacion.nombre.toLowerCase()} está publicado por
              modelo y calidad de repuesto.
            </p>
            <Link
              href={`/reparar/${reparacion.slug}`}
              className="mt-4 inline-flex min-h-11 items-center rounded-md bg-blanco px-5 py-3 font-medium text-negro transition-opacity hover:opacity-90"
            >
              Ver precios
            </Link>
          </aside>
        )}
      </div>
    </article>
  );
}
