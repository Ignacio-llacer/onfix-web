/**
 * Interpretación del horario de una sede.
 *
 * En el Sheets el horario es una sola celda con este formato:
 *
 *   L 10:00-14:30,17:00-21:00 | M ... | X 09:00-21:00 | ... | D cerrado
 *
 * Una celda y no siete columnas para que quien lo edita lo vea de un vistazo y
 * lo pueda pegar de golpe. Es estricto a propósito: de aquí sale tanto lo que
 * lee una persona en /contacto como el `openingHoursSpecification` que Google
 * necesita para mostrar el horario en los resultados locales, y eso no se puede
 * sacar de una frase escrita a mano.
 *
 * El exportador valida el formato, así que si algo no encaja se ve al exportar
 * y no en la web. Aquí, si una línea no se entiende, se ignora en silencio en
 * lugar de tirar la página: un horario incompleto es mejor que un 500.
 */

/** Códigos del Sheets → día. `iso` es lo que espera schema.org. */
const DIAS = [
  { codigo: "L", nombre: "Lunes", corto: "Lun", iso: "Monday" },
  { codigo: "M", nombre: "Martes", corto: "Mar", iso: "Tuesday" },
  { codigo: "X", nombre: "Miércoles", corto: "Mié", iso: "Wednesday" },
  { codigo: "J", nombre: "Jueves", corto: "Jue", iso: "Thursday" },
  { codigo: "V", nombre: "Viernes", corto: "Vie", iso: "Friday" },
  { codigo: "S", nombre: "Sábado", corto: "Sáb", iso: "Saturday" },
  { codigo: "D", nombre: "Domingo", corto: "Dom", iso: "Sunday" },
] as const;

export type Tramo = { desde: string; hasta: string };

export type DiaHorario = {
  codigo: string;
  nombre: string;
  corto: string;
  iso: string;
  /** Vacío = cerrado. */
  tramos: Tramo[];
};

const TRAMO = /^([0-2]\d:[0-5]\d)-([0-2]\d:[0-5]\d)$/;

/**
 * Convierte la celda en los siete días, siempre en orden de lunes a domingo.
 * Un día que no aparezca en la celda se devuelve como cerrado.
 */
export function interpretarHorario(celda: string | null): DiaHorario[] {
  const porCodigo = new Map<string, Tramo[]>();

  for (const trozo of (celda ?? "").split("|")) {
    const texto = trozo.trim();
    if (!texto) continue;

    const codigo = texto.slice(0, 1).toUpperCase();
    const resto = texto.slice(1).trim();
    if (!DIAS.some((d) => d.codigo === codigo)) continue;

    if (/^cerrado$/i.test(resto)) {
      porCodigo.set(codigo, []);
      continue;
    }

    const tramos: Tramo[] = [];
    for (const parte of resto.split(",")) {
      const encaja = parte.trim().match(TRAMO);
      if (encaja) tramos.push({ desde: encaja[1], hasta: encaja[2] });
    }
    if (tramos.length) porCodigo.set(codigo, tramos);
  }

  return DIAS.map((d) => ({ ...d, tramos: porCodigo.get(d.codigo) ?? [] }));
}

/** «10:00–14:30 y 17:00–21:00» o «Cerrado». Con guion largo, no con menos. */
export function textoDia(dia: DiaHorario): string {
  if (!dia.tramos.length) return "Cerrado";
  return dia.tramos.map((t) => `${t.desde}–${t.hasta}`).join(" y ");
}

/**
 * Agrupa los días seguidos con el mismo horario: «Lunes a viernes» en lugar de
 * cinco líneas iguales. Es como lo lee una persona.
 */
export function horarioAgrupado(dias: DiaHorario[]): { dias: string; horas: string }[] {
  const bloques: { primero: DiaHorario; ultimo: DiaHorario; horas: string }[] = [];

  for (const dia of dias) {
    const horas = textoDia(dia);
    const ultimo = bloques.at(-1);
    if (ultimo && ultimo.horas === horas) ultimo.ultimo = dia;
    else bloques.push({ primero: dia, ultimo: dia, horas });
  }

  return bloques.map((b) => ({
    dias:
      b.primero === b.ultimo
        ? b.primero.nombre
        : `${b.primero.nombre} a ${b.ultimo.nombre.toLowerCase()}`,
    horas: b.horas,
  }));
}

/** ¿Abre algún día de fin de semana? Útil para decirlo sin rodeos. */
export function abreFinDeSemana(dias: DiaHorario[]): boolean {
  return dias.some((d) => (d.codigo === "S" || d.codigo === "D") && d.tramos.length > 0);
}

/**
 * `openingHoursSpecification` para el JSON-LD de LocalBusiness. Un tramo por
 * entrada: Google no entiende «mañana y tarde» en una sola.
 */
export function especificacionSchema(dias: DiaHorario[]) {
  return dias.flatMap((dia) =>
    dia.tramos.map((tramo) => ({
      "@type": "OpeningHoursSpecification" as const,
      dayOfWeek: `https://schema.org/${dia.iso}`,
      opens: tramo.desde,
      closes: tramo.hasta,
    }))
  );
}
