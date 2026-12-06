"use client";

/**
 * Navegación principal. Es cliente porque hace dos cosas que necesitan el
 * navegador: marcar el enlace de la página actual y abrir el menú en móvil.
 * Nada más de la cabecera es cliente.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SelectorSede } from "./SelectorSede";
import { NAV_PRINCIPAL } from "@/lib/sitio";

/** ¿Estamos en esta sección? /reparar sigue activo dentro de /reparar/bateria. */
function esActiva(ruta: string, href: string) {
  return ruta === href || ruta.startsWith(`${href}/`);
}

export function Navegacion({
  sedes,
}: {
  sedes: { slug: string; nombre: string }[];
}) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const idMenu = useId();
  const botonRef = useRef<HTMLButtonElement>(null);

  // Al navegar, el menú se cierra. Si no, en móvil te quedas con el panel
  // abierto sobre la página nueva.
  useEffect(() => {
    setAbierto(false);
  }, [ruta]);

  // Escape cierra y devuelve el foco al botón, que es de donde salió.
  useEffect(() => {
    if (!abierto) return;

    const alPulsar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", alPulsar);
    // Con el menú desplegado, el fondo no debe poder desplazarse.
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", alPulsar);
      document.body.style.overflow = overflowPrevio;
    };
  }, [abierto]);

  return (
    <>
      {/* ---------------------------------------------------- escritorio */}
      <nav aria-label="Navegación principal" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {NAV_PRINCIPAL.map((enlace) => {
            const activa = esActiva(ruta, enlace.href);
            return (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  aria-current={activa ? "page" : undefined}
                  className={`relative block rounded px-3 py-2 text-[0.9375rem] transition-colors ${
                    activa
                      ? "font-medium text-blanco"
                      : "text-gris hover:text-blanco"
                  }`}
                >
                  {enlace.texto}
                  {/* El subrayado ámbar es el único sitio donde asoma el acento. */}
                  {activa && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-blanco"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* ---------------------------------------------------------- móvil */}
      <button
        ref={botonRef}
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls={idMenu}
        className="-mr-2 flex items-center gap-2 rounded px-2 py-2 text-[0.9375rem] font-medium md:hidden"
      >
        <span
          aria-hidden="true"
          className="relative flex h-4 w-5 flex-col justify-between"
        >
          <span
            className={`h-0.5 w-full rounded-full bg-blanco transition-transform ${
              abierto ? "translate-y-[7px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-full rounded-full bg-blanco transition-opacity ${
              abierto ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-0.5 w-full rounded-full bg-blanco transition-transform ${
              abierto ? "-translate-y-[7px] -rotate-45" : ""
            }`}
          />
        </span>
        {abierto ? "Cerrar" : "Menú"}
      </button>

      {abierto && (
        <nav
          id={idMenu}
          aria-label="Navegación principal"
          className="absolute inset-x-0 top-full border-b border-filete bg-celda md:hidden"
        >
          <ul className="contenedor flex flex-col py-2">
            {NAV_PRINCIPAL.map((enlace) => {
              const activa = esActiva(ruta, enlace.href);
              return (
                <li key={enlace.href} className="border-b border-filete last:border-0">
                  <Link
                    href={enlace.href}
                    aria-current={activa ? "page" : undefined}
                    className="flex items-center justify-between py-3.5 text-lg"
                  >
                    <span className={activa ? "font-medium" : "text-gris"}>
                      {enlace.texto}
                    </span>
                    {activa && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-blanco"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* El selector de sede en móvil vive aquí, donde hay espacio para
              que las opciones se toquen con el pulgar. Con una sola sede
              activa no hay nada que elegir y no se pinta. */}
          {sedes.length > 1 && (
            <div className="contenedor border-t border-filete py-5">
              <SelectorSede sedes={sedes} variante="ancho" />
              <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-gris">
                Los precios de todos los talleres se muestran siempre. Esto solo
                marca cuál es el tuyo.
              </p>
            </div>
          )}
        </nav>
      )}
    </>
  );
}
