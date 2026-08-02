"use client";

/**
 * Entrada suave al entrar en pantalla.
 *
 * Vive en el layout, y el layout NO se vuelve a montar al navegar entre
 * páginas del App Router. Por eso depende de la ruta: sin esa dependencia, el
 * efecto corría una sola vez, los elementos de la página siguiente nunca
 * llegaban a observarse y se quedaban en opacidad cero. Se veía como una
 * página en blanco que aparecía al refrescar.
 *
 * Un único IntersectionObserver para toda la página, no uno por elemento, y se
 * desconecta en cuanto ha revelado todo.
 *
 * Lo que ya está en pantalla al cargar se revela de inmediato: animar algo que
 * el visitante ya está mirando solo retrasa la lectura.
 */

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function Revelar() {
  const ruta = usePathname();

  useEffect(() => {
    const nodos = Array.from(document.querySelectorAll<HTMLElement>("[data-revelar]"));
    if (!nodos.length) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      for (const n of nodos) n.dataset.visible = "true";
      return;
    }

    const alto = window.innerHeight;
    const pendientes: HTMLElement[] = [];

    for (const n of nodos) {
      if (n.dataset.visible === "true") continue;
      if (n.getBoundingClientRect().top < alto * 0.9) n.dataset.visible = "true";
      else pendientes.push(n);
    }
    if (!pendientes.length) return;

    let quedan = pendientes.length;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          (entrada.target as HTMLElement).dataset.visible = "true";
          observador.unobserve(entrada.target);
          if (--quedan === 0) observador.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );

    for (const n of pendientes) observador.observe(n);
    return () => observador.disconnect();
  }, [ruta]);

  return null;
}
