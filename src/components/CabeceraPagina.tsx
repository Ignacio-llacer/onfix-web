/** Encabezado común de página: un solo h1, entradilla opcional. */
export function CabeceraPagina({
  titulo,
  entradilla,
}: {
  titulo: React.ReactNode;
  entradilla?: React.ReactNode;
}) {
  return (
    <div className="border-b border-filete">
      <div className="contenedor py-14 md:py-20">
        <h1 className="max-w-4xl text-h1">{titulo}</h1>
        {entradilla && (
          <p className="prosa mt-6 text-lg leading-relaxed text-apagado">
            {entradilla}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Andamio de desarrollo: qué falta en esta página y en qué fase entra.
 *
 * No es contenido: es una nota de obra para poder revisar la navegación antes
 * de que haya nada dentro. Cada bloque desaparece cuando su fase se cierra.
 * Antes de lanzar no debe quedar ninguno:  grep -r "Andamio" src/app
 */
export function Andamio({
  fase,
  puntos,
}: {
  fase: string;
  puntos: readonly string[];
}) {
  return (
    <section
      aria-label="Nota de desarrollo"
      className="contenedor my-14 max-w-3xl"
    >
      <div className="rounded-lg border border-dashed border-filete-fuerte bg-hundido px-6 py-6">
        <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-acento-texto">
          Andamio · entra en la {fase}
        </p>
        <ul className="mt-4 space-y-2 text-[0.9375rem] text-apagado">
          {puntos.map((punto) => (
            <li key={punto} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 h-1 w-3 shrink-0 bg-filete-fuerte" />
              <span>{punto}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
