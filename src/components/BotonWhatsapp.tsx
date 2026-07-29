/**
 * Botón de WhatsApp.
 *
 * Sin importaciones de datos, para que valga igual en servidor y en cliente.
 *
 * El verde solo se usa aquí. En toda la web no hay otro elemento verde, para
 * que el verde signifique una sola cosa: escribir al taller.
 *
 * No lleva el logotipo de WhatsApp sino un bocadillo genérico: no voy a
 * redibujar de memoria una marca registrada, y el texto ya dice a dónde va.
 */

type Props = {
  href: string;
  children: React.ReactNode;
  /** `principal` es el bloque verde; `discreto` va dentro de una celda. */
  variante?: "principal" | "discreto";
  /** Contexto para lectores de pantalla, porque «WhatsApp» solo no dice nada. */
  etiqueta?: string;
};

function Bocadillo({ clase }: { clase: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="currentColor"
      className={clase}
    >
      <path d="M10 2.5c-4.28 0-7.75 3.19-7.75 7.13 0 1.98.88 3.77 2.3 5.06-.13.9-.5 1.9-1.1 2.7-.14.19.03.45.26.4 1.5-.32 2.7-.9 3.53-1.4.87.24 1.8.37 2.76.37 4.28 0 7.75-3.19 7.75-7.13S14.28 2.5 10 2.5Z" />
    </svg>
  );
}

export function BotonWhatsapp({
  href,
  children,
  variante = "principal",
  etiqueta,
}: Props) {
  const comun =
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-opacity hover:opacity-90";

  const estilo =
    variante === "principal"
      ? "min-h-11 bg-whatsapp px-5 py-3 text-lienzo"
      : "min-h-11 border border-whatsapp/35 px-3 py-2 text-[0.8125rem] text-whatsapp hover:border-whatsapp";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${comun} ${estilo}`}
    >
      <Bocadillo clase={variante === "principal" ? "h-5 w-5" : "h-4 w-4"} />
      <span>{children}</span>
      {etiqueta && <span className="sr-only"> {etiqueta}</span>}
    </a>
  );
}
