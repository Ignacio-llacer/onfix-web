"use client";

/**
 * Entrada suave al entrar en pantalla.
 *
 * Un único IntersectionObserver para toda la página, no uno por elemento, y
 * se desconecta en cuanto ha revelado todo: no hay nada escuchando scroll
 * cuando ya no hace falta.
 *
 * Lo que está en el primer pantallazo se revela de inmediato — animar algo que
 * ya se ve al cargar solo retrasa la lectura.
 *
 * Con prefers-reduced-motion el CSS ya deja todo visible, así que este
 * componente no tiene nada que hacer.
 */

import { useEffect } from "react";

export function Revelar() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodos = Array.from(document.querySelectorAll<HTMLElement>("[data-revelar]"));

    if (reduce) {
      for (const n of nodos) n.dataset.visible = "true";
      return;
    }

    const alto = window.innerHeight;
    const pendientes: HTMLElement[] = [];

    for (const n of nodos) {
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
  }, []);

  return null;
}
