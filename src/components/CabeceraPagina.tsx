/**
 * Encabezado común de página: rótulo técnico opcional, un solo h1 en la
 * display y entradilla. Es lo que da la misma voz a las 29 páginas sin tener
 * que maquetar cada una.
 */
export function CabeceraPagina({
  rotulo,
  titulo,
  entradilla,
}: {
  rotulo?: string;
  titulo: React.ReactNode;
  entradilla?: React.ReactNode;
}) {
  return (
    <div className="border-b border-filete">
      <div className="contenedor py-14 md:py-20">
        {rotulo && <p className="rotulo mb-4">{rotulo}</p>}
        <h1 className="display max-w-[20ch] text-h1">{titulo}</h1>
        {entradilla && (
          <p className="prosa mt-6 text-[1.0625rem] leading-relaxed text-gris">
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
      <div className="rounded-lg border border-dashed border-borde-vivo bg-alzado px-6 py-6">
        <p className="font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gris">
          Andamio · entra en la {fase}
        </p>
        <ul className="mt-4 space-y-2 text-[0.9375rem] text-gris">
          {puntos.map((punto) => (
            <li key={punto} className="flex gap-3">
              <span aria-hidden="true" className="mt-2.5 h-1 w-3 shrink-0 bg-borde-vivo" />
              <span>{punto}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
