/**
 * Botón de WhatsApp.
 *
 * Sin importaciones de datos, para que valga en servidor y en cliente.
 *
 * Va en blanco y negro, no en el verde de WhatsApp: la paleta de la marca es
 * monocroma y meter un solo elemento verde rompería la única regla del diseño.
 * A cambio se pierde el reconocimiento instantáneo del verde justo en el punto
 * de conversión, así que lo compensamos diciendo «WhatsApp» con todas las
 * letras en vez de fiarlo a un icono.
 *
 * El icono es un bocadillo genérico, no el logotipo de WhatsApp: no se
 * redibuja de memoria una marca registrada.
 */

type Props = {
  href: string;
  children: React.ReactNode;
  /** `solido` para la llamada principal; `linea` para dentro de una celda. */
  variante?: "solido" | "linea";
  /** Contexto para lectores de pantalla: «WhatsApp» a secas no dice a quién. */
  etiqueta?: string;
};

function Bocadillo({ clase }: { clase: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className={clase}>
      <path d="M10 2.5c-4.28 0-7.75 3.19-7.75 7.13 0 1.98.88 3.77 2.3 5.06-.13.9-.5 1.9-1.1 2.7-.14.19.03.45.26.4 1.5-.32 2.7-.9 3.53-1.4.87.24 1.8.37 2.76.37 4.28 0 7.75-3.19 7.75-7.13S14.28 2.5 10 2.5Z" />
    </svg>
  );
}

export function BotonWhatsapp({
  href,
  children,
  variante = "solido",
  etiqueta,
}: Props) {
  const solido = variante === "solido";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`boton ${solido ? "boton-solido" : "boton-linea !px-3.5 !py-2 !text-[0.625rem]"}`}
    >
      <Bocadillo clase={solido ? "h-4 w-4" : "h-3.5 w-3.5"} />
      <span>{children}</span>
      {etiqueta && <span className="sr-only"> {etiqueta}</span>}
    </a>
  );
}
