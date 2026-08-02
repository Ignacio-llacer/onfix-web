import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NoEncontrada() {
  return (
    <div className="contenedor py-24 md:py-32">
      <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-gris">
        Error 404
      </p>
      <h1 className="display mt-5 text-h1">Esta página no existe</h1>
      <p className="prosa mt-6 text-lg leading-relaxed text-gris">
        Puede que la dirección haya cambiado. Los precios de reparación están
        en el tarifario, y si buscabas algo concreto nos lo puedes preguntar
        directamente.
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/reparar"
          className="inline-flex items-center justify-center rounded-md bg-blanco px-6 py-3.5 font-medium text-negro transition-opacity hover:opacity-90"
        >
          Ver precios de reparación
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md border border-borde-vivo px-6 py-3.5 font-medium transition-colors hover:border-blanco"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
