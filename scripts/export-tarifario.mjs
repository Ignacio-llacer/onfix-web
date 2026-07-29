#!/usr/bin/env node
/**
 * OnFix — exportador del tarifario a JSON.
 *
 * Lee el tarifario descargado de Google Sheets y genera los JSON que consume
 * la web. No toca la red y no necesita credenciales: trabaja sobre un archivo
 * local.
 *
 * Uso:
 *   npm run tarifario
 *   npm run tarifario -- --archivo data/otro.xlsx
 *
 * Flujo de trabajo:
 *   1. En Google Sheets: Archivo > Descargar > Microsoft Excel (.xlsx)
 *   2. Guardar el archivo en  data/OnFix_Tarifario_B2C.xlsx  (sobrescribiendo)
 *   3. npm run tarifario
 *   4. Revisar el resumen, hacer commit del JSON y desplegar
 *
 * Si hay errores graves, el script termina con código 1 y NO escribe nada:
 * la web sigue sirviendo el último JSON bueno.
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import XLSX from "xlsx";

// ------------------------------------------------------------------ config
const ENTRADA_POR_DEFECTO = "data/OnFix_Tarifario_B2C.xlsx";
const SALIDA = "src/data";
const FILA_CABECERA = 4; // contrato con el Sheets: la cabecera vive en la fila 4
const CALIDADES = ["original", "premium", "economica"];
const SEDES = ["madrid", "granada"];

const args = process.argv.slice(2);
const idx = args.indexOf("--archivo");
const ENTRADA = idx !== -1 ? args[idx + 1] : ENTRADA_POR_DEFECTO;

const errores = [];
const avisos = [];
const err = (m) => errores.push(m);
const avisar = (m) => avisos.push(m);

// ------------------------------------------------------------------ helpers
const leerHoja = (wb, nombre) => {
  if (!wb.SheetNames.includes(nombre)) {
    err(`Falta la hoja «${nombre}». ¿Se ha renombrado en el Sheets?`);
    return [];
  }
  return XLSX.utils.sheet_to_json(wb.Sheets[nombre], {
    header: 1,
    blankrows: false,
    defval: null,
  });
};

const filasDatos = (matriz) => matriz.slice(FILA_CABECERA); // 0-indexado

const texto = (v) => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === "" || s === "—" ? null : s;
};

const numero = (v) => {
  if (v === null || v === undefined || v === "" || v === "—") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
};

const si = (v) => {
  const s = texto(v);
  return s ? /^s[íi]$/i.test(s) : false;
};

const slugificar = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * Normaliza el texto de una celda para comparar r\u00f3tulos de bloque.
 *
 * Se usa para localizar d\u00f3nde empieza cada bloque dentro de una hoja. Hace
 * falta porque sheet_to_json descarta las filas vac\u00edas: los \u00edndices del array
 * NO coinciden con los n\u00fameros de fila del Sheets, as\u00ed que un bloque no se
 * puede localizar contando filas. Se localiza por su r\u00f3tulo.
 */
const norm = (v) => slugificar(texto(v) ?? "");

// ------------------------------------------------------------------ carga
if (!fs.existsSync(ENTRADA)) {
  console.error(`\n✗ No encuentro el archivo: ${ENTRADA}`);
  console.error(
    "  Descarga el tarifario del Sheets (Archivo > Descargar > .xlsx)\n" +
      `  y guárdalo en ${ENTRADA_POR_DEFECTO}\n`
  );
  process.exit(1);
}

const wb = XLSX.readFile(ENTRADA, { cellDates: false });

// ------------------------------------------------------------------ sedes
// La hoja «Sedes» tiene DOS bloques: arriba los talleres y debajo las
// plantillas del mensaje de WhatsApp. Antes se leía la hoja entera como si
// todo fueran sedes, y las seis filas del segundo bloque acababan dentro de
// sedes.json como sedes fantasma. Se parte por el rótulo del segundo bloque.
const hojaSedes = filasDatos(leerHoja(wb, "Sedes"));
const iMensajes = hojaSedes.findIndex((f) =>
  norm(f[0]).startsWith("mensaje-que-se-envia")
);

if (iMensajes === -1)
  avisar(
    "En la hoja Sedes no encuentro el rótulo «Mensaje que se envía por WhatsApp». " +
      "Si se ha renombrado, las plantillas del mensaje no se exportarán."
  );

const sedes = (iMensajes === -1 ? hojaSedes : hojaSedes.slice(0, iMensajes))
  // una sede de verdad tiene nombre Y slug; los rótulos del segundo bloque no
  .filter((f) => texto(f[0]) && texto(f[1]))
  .map((f) => ({
    nombre: texto(f[0]),
    slug: texto(f[1]) || slugificar(texto(f[0])),
    whatsapp: texto(f[2]),
    telefono: texto(f[3]),
    direccion: texto(f[4]),
    horario: texto(f[5]),
    mapa: texto(f[6]),
    activa: si(f[7]),
    email: texto(f[8]),
  }));

for (const s of sedes) {
  if (!s.activa) continue;
  if (!s.whatsapp) err(`Sede «${s.nombre}»: falta el número de WhatsApp.`);
  else if (!/^34\d{9}$/.test(s.whatsapp)) {
    // Un número nacional de nueve dígitos pasaba la validación anterior y
    // producía un enlace de wa.me roto sin que nadie se enterase.
    const pista = /^\d{9}$/.test(s.whatsapp)
      ? ` Parece un número nacional al que le falta el prefijo: prueba con «34${s.whatsapp}».`
      : "";
    err(
      `Sede «${s.nombre}»: el WhatsApp tiene que ir en formato internacional, 34 y ` +
        `nueve dígitos, sin espacios ni signos (ej. 34600111222). ` +
        `Valor actual: «${s.whatsapp}».${pista}`
    );
  }
  if (!s.direccion) avisar(`Sede «${s.nombre}»: falta la dirección.`);
  if (!s.horario) avisar(`Sede «${s.nombre}»: falta el horario.`);
  else {
    // De esta celda sale el horario que lee una persona en /contacto y el
    // openingHoursSpecification que Google necesita para el SEO local. Si el
    // formato no encaja, es mejor verlo aquí que descubrir que la web publica
    // un horario a medias.
    const DIAS_HORARIO = ["L", "M", "X", "J", "V", "S", "D"];
    const vistos = [];
    for (const trozo of s.horario.split("|")) {
      const t = trozo.trim();
      if (!t) continue;
      const dia = t.slice(0, 1).toUpperCase();
      const resto = t.slice(1).trim();

      if (!DIAS_HORARIO.includes(dia)) {
        err(
          `Sede «${s.nombre}»: en el horario, «${t.slice(0, 24)}…» no empieza por un día válido ` +
            `(${DIAS_HORARIO.join(" ")}).`
        );
        continue;
      }
      if (vistos.includes(dia))
        err(`Sede «${s.nombre}»: el día «${dia}» aparece dos veces en el horario.`);
      vistos.push(dia);

      if (/^cerrado$/i.test(resto)) continue;

      for (const parte of resto.split(",")) {
        const p = parte.trim();
        if (!/^([0-2]\d:[0-5]\d)-([0-2]\d:[0-5]\d)$/.test(p))
          err(
            `Sede «${s.nombre}»: el tramo «${p}» del día «${dia}» no tiene el formato ` +
              `HH:MM-HH:MM con la hora a dos dígitos (09:00, no 9:00).`
          );
        else {
          const [desde, hasta] = p.split("-");
          if (desde >= hasta)
            err(
              `Sede «${s.nombre}»: el tramo «${p}» del día «${dia}» cierra antes de abrir.`
            );
        }
      }
    }
    const faltan = DIAS_HORARIO.filter((d) => !vistos.includes(d));
    if (faltan.length)
      avisar(
        `Sede «${s.nombre}»: en el horario faltan los días ${faltan.join(", ")}. ` +
          `Se darán por cerrados. Si es correcto, mejor escribirlo como «${faltan[0]} cerrado».`
      );
  }
  if (!s.mapa) avisar(`Sede «${s.nombre}»: falta la URL de Google Maps.`);
  else {
    // Una URL copiada de la barra de direcciones tras buscar en Google arrastra
    // el estado de esa búsqueda: la marca de tiempo de la sesión y el término
    // buscado, codificado. Eso acaba en el código fuente de una web pública, y
    // además esos parámetros no son estables. El enlace bueno es el de /search
    // con la dirección.
    const basura = ["sxsrf", "gs_lcrp", "gs_lp", "gs_lcp", "sca_esv", "uact", "biw", "bih", "ved"];
    const encontrados = basura.filter((p) => s.mapa.includes(`${p}=`));
    if (encontrados.length) {
      const limpia = s.direccion
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`
        : "https://www.google.com/maps/search/?api=1&query=<la dirección de la sede>";
      avisar(
        `Sede «${s.nombre}»: la URL de Maps es una URL de búsqueda, no un enlace al sitio. ` +
          `Lleva pegados ${encontrados.map((p) => `«${p}»`).join(", ")}, que son el estado de ` +
          `tu sesión de navegador. Sustitúyela en la hoja Sedes por:\n        ${limpia}`
      );
    }
  }
  // El email no se avisa: se ha decidido no mostrarlo por ahora. El campo se
  // sigue exportando por si algún día se rellena, y entonces sí se valida.
  // Un aviso que nadie va a atender enseña a ignorar los avisos.
  if (s.email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(s.email))
    err(`Sede «${s.nombre}»: el email «${s.email}» no parece una dirección válida.`);
}
const sedesActivas = sedes.filter((s) => s.activa).map((s) => s.slug);
for (const s of SEDES)
  if (!sedes.some((x) => x.slug === s))
    err(`No encuentro la sede «${s}» en la hoja Sedes.`);

// ------------------------------------------------- plantillas de WhatsApp
// El botón de WhatsApp llega con el mensaje ya escrito. Estas plantillas son
// ese mensaje, y los huecos entre llaves los sustituye la web.
const HUECOS_VALIDOS = [
  "reparacion",
  "modelo",
  "calidad",
  "sede",
  "precio",
  "dispositivo",
  "estado",
];

const plantillas = {};
if (iMensajes !== -1) {
  const bloque = hojaSedes.slice(iMensajes + 1);
  const iCabecera = bloque.findIndex((f) => norm(f[0]) === "contexto");

  if (iCabecera === -1)
    avisar(
      "En el bloque de mensajes de la hoja Sedes falta la cabecera «Contexto». " +
        "No se exportará ninguna plantilla."
    );

  for (const f of iCabecera === -1 ? [] : bloque.slice(iCabecera + 1)) {
    const contexto = texto(f[0]);
    if (!contexto) continue;

    const cuerpo = texto(f[1]);
    if (!cuerpo) {
      avisar(`Plantilla de WhatsApp «${contexto}»: la fila existe pero está sin texto.`);
      continue;
    }

    const clave = slugificar(contexto);
    if (plantillas[clave])
      err(`Plantilla de WhatsApp duplicada: «${contexto}».`);

    // Una errata en un hueco no se ve al leer la hoja, pero el cliente recibe
    // el mensaje con «{modelo}» literal dentro. Mejor fallar aquí.
    for (const [, hueco] of cuerpo.matchAll(/\{([^}]*)\}/g))
      if (!HUECOS_VALIDOS.includes(hueco))
        err(
          `Plantilla «${contexto}»: el hueco «{${hueco}}» no existe. ` +
            `Los válidos son: ${HUECOS_VALIDOS.map((h) => `{${h}}`).join(", ")}.`
        );

    plantillas[clave] = cuerpo;
  }
}

if (!plantillas["reparacion"])
  err(
    "Falta la plantilla de WhatsApp «Reparación» en la hoja Sedes. Sin ella el " +
      "botón del tarifario no puede llevar el mensaje escrito."
  );

if (!plantillas["reparacion-sin-precio"])
  avisar(
    "Falta la plantilla «Reparación sin precio». Mientras no exista, una reparación " +
      "sin precio publicado tendría que usar la plantilla con {precio} y el mensaje " +
      "diría que el cliente ha visto en la web un precio que no existe."
  );
else if (plantillas["reparacion-sin-precio"].includes("{precio}"))
  err(
    "La plantilla «Reparación sin precio» contiene {precio}. Es justo la que se usa " +
      "cuando no hay precio: quita esa parte de la frase."
  );

// ------------------------------------------------------------------ modelos
const modelos = filasDatos(leerHoja(wb, "Modelos"))
  .filter((f) => texto(f[0]))
  .map((f) => ({
    nombre: texto(f[0]),
    slug: texto(f[1]) || slugificar(texto(f[0])),
    generacion: texto(f[2]),
    pantalla: texto(f[3]),
    anio: numero(f[4]),
    activo: si(f[5]),
  }));

const slugsModelo = new Set();
for (const m of modelos) {
  if (slugsModelo.has(m.slug)) err(`Slug de modelo duplicado: «${m.slug}».`);
  slugsModelo.add(m.slug);
}
const modeloPorNombre = new Map(modelos.map((m) => [m.nombre, m]));

// ------------------------------------------------------------ reparaciones
const reparaciones = filasDatos(leerHoja(wb, "Reparaciones"))
  .filter((f) => texto(f[0]))
  .map((f) => ({
    nombre: texto(f[0]),
    slug: texto(f[1]) || slugificar(texto(f[0])),
    categoria: texto(f[2]),
    aplica: { original: si(f[3]), premium: si(f[4]), economica: si(f[5]) },
    tiempo: texto(f[6]),
    seo: {
      titulo: texto(f[9]),
      descripcion: texto(f[10]),
      h1: texto(f[11]),
      resumen: texto(f[12]),
    },
  }));

const slugsRep = new Set();
for (const r of reparaciones) {
  if (slugsRep.has(r.slug)) err(`Slug de reparación duplicado: «${r.slug}».`);
  slugsRep.add(r.slug);
  if (!Object.values(r.aplica).some(Boolean))
    err(`«${r.nombre}»: no tiene ninguna calidad marcada como aplicable.`);
  const faltan = Object.entries(r.seo)
    .filter(([, v]) => !v)
    .map(([k]) => k);
  if (faltan.length)
    avisar(`«${r.nombre}»: sin textos SEO (${faltan.join(", ")}).`);
}
const repPorNombre = new Map(reparaciones.map((r) => [r.nombre, r]));

// ------------------------------------------------------------- tarifas B2C
const filasTarifa = filasDatos(leerHoja(wb, "Tarifario B2C")).filter((f) =>
  texto(f[0]) && texto(f[1])
);

const tarifas = [];
let descuadres = 0;
const sinPrecio = { madrid: 0, granada: 0 };

for (const [i, f] of filasTarifa.entries()) {
  const nFila = FILA_CABECERA + i + 1;
  const modelo = modeloPorNombre.get(texto(f[0]));
  const rep = repPorNombre.get(texto(f[1]));

  if (!modelo) {
    err(`Fila ${nFila}: el modelo «${texto(f[0])}» no está en la hoja Modelos.`);
    continue;
  }
  if (!rep) {
    err(`Fila ${nFila}: la reparación «${texto(f[1])}» no está en la hoja Reparaciones.`);
    continue;
  }

  const precios = {
    madrid: { original: numero(f[2]), premium: numero(f[3]), economica: numero(f[4]) },
    granada: { original: numero(f[5]), premium: numero(f[6]), economica: numero(f[7]) },
  };
  const visible = { madrid: si(f[9]), granada: si(f[10]) };

  // un precio en una calidad que no aplica es un error de relleno
  for (const sede of SEDES)
    for (const cal of CALIDADES)
      if (precios[sede][cal] !== null && !rep.aplica[cal])
        err(
          `Fila ${nFila} (${modelo.nombre} / ${rep.nombre}): hay precio en ` +
            `«${cal}» para ${sede}, pero esa calidad no aplica a esta reparación.`
        );

  // precio en una sede y no en la otra
  for (const cal of CALIDADES) {
    const a = precios.madrid[cal] !== null;
    const b = precios.granada[cal] !== null;
    if (a !== b) descuadres++;
  }

  // publicable = visible + al menos un precio en esa sede
  const publicable = {};
  for (const sede of SEDES) {
    const conPrecio = CALIDADES.some((c) => precios[sede][c] !== null);
    publicable[sede] = visible[sede] && conPrecio && modelo.activo;
    if (visible[sede] && !conPrecio) sinPrecio[sede]++;
  }

  tarifas.push({
    id: `${modelo.slug}--${rep.slug}`,
    modelo: modelo.slug,
    reparacion: rep.slug,
    tiempo: rep.tiempo,
    precios,
    visible,
    publicable,
    notas: texto(f[11]),
  });
}

for (const sede of SEDES)
  if (sinPrecio[sede])
    avisar(
      `${sinPrecio[sede]} reparación(es) marcadas visibles en ${sede} pero sin precio. ` +
        `No se publicarán hasta que Luis las rellene.`
    );

if (descuadres)
  avisar(
    `${descuadres} precio(s) están puestos en una sede y no en la otra. ` +
      `Revísalo en el bloque de comprobaciones del Sheets.`
  );

// -------------------------------------------------------- otras hojas
const placaBase = leerHoja(wb, "Placa base")
  .slice(12)
  .filter((f) => texto(f[0]))
  .map((f) => ({
    grupo: texto(f[0]),
    desde: {
      madrid: { nivel1: numero(f[1]), nivel2: numero(f[2]), nivel3: numero(f[3]) },
      granada: { nivel1: numero(f[4]), nivel2: numero(f[5]), nivel3: numero(f[6]) },
    },
  }));

const servicios = filasDatos(leerHoja(wb, "Servicios"))
  .filter((f) => texto(f[0]))
  .map((f) => ({
    nombre: texto(f[0]),
    slug: texto(f[1]) || slugificar(texto(f[0])),
    descripcion: texto(f[2]),
    precios: {
      madrid: texto(f[3]) === "Gratuito" ? "gratuito" : numero(f[3]),
      granada: texto(f[4]) === "Gratuito" ? "gratuito" : numero(f[4]),
    },
    visible: { madrid: si(f[5]), granada: si(f[6]) },
  }));

// La hoja «Políticas» también tiene dos bloques: la garantía por calidad de
// repuesto y, debajo, las condiciones generales en viñetas. Las condiciones se
// perdían: son la letra pequeña de la página de precios y de
// /terminos-garantia, y ya están redactadas, así que se exportan.
const hojaPoliticas = filasDatos(leerHoja(wb, "Políticas"));
const iCondiciones = hojaPoliticas.findIndex(
  (f) => norm(f[0]) === "condiciones-generales"
);

const calidadesPolitica = (
  iCondiciones === -1 ? hojaPoliticas : hojaPoliticas.slice(0, iCondiciones)
)
  .filter((f) => texto(f[0]) && numero(f[1]) !== null)
  .map((f) => ({
    calidad: slugificar(texto(f[0])).replace("compatible-", ""),
    etiqueta: texto(f[0]),
    garantiaMeses: numero(f[1]),
    descripcion: texto(f[2]),
  }));

// Si alguien renombra «Compatible premium» en la hoja, la clave deja de
// coincidir con la del tarifario y la web se queda sin garantía sin avisar.
for (const p of calidadesPolitica)
  if (!CALIDADES.includes(p.calidad))
    err(
      `Hoja Políticas: «${p.etiqueta}» no corresponde a ninguna calidad conocida ` +
        `(${CALIDADES.join(", ")}). ¿Se ha renombrado en la hoja?`
    );

const condiciones =
  iCondiciones === -1
    ? []
    : hojaPoliticas
        .slice(iCondiciones + 1)
        .map((f) => texto(f[0]))
        .filter(Boolean)
        .map((s) => s.replace(/^[•·*•-]\s*/, "").trim())
        .filter(Boolean);

if (!calidadesPolitica.length)
  avisar(
    "La hoja Políticas no tiene meses de garantía rellenados. La web no podrá decir " +
      "qué garantía lleva cada precio, y eso acompaña al precio siempre."
  );
if (!condiciones.length)
  avisar(
    "La hoja Políticas no tiene condiciones generales: /terminos-garantia se quedaría " +
      "sin la letra pequeña."
  );

// ------------------------------------------------------------------ salida
const conPrecio = tarifas.filter((t) =>
  sedesActivas.some((s) => t.publicable[s])
).length;

/**
 * Cuántas tarifas publicables tenía la exportación anterior.
 *
 * Sirve para distinguir dos situaciones que antes se trataban igual y no lo
 * son: «todavía no hay precios», que es el estado normal al arrancar y durante
 * el lanzamiento con todo hacia WhatsApp, y «había precios y algo los ha
 * borrado», que sí es una emergencia.
 *
 * null = no había exportación previa con la que comparar.
 */
const rutaTarifasPrevias = path.join(SALIDA, "tarifas.json");
let publicablesPrevias = null;
if (fs.existsSync(rutaTarifasPrevias)) {
  try {
    const previas = JSON.parse(fs.readFileSync(rutaTarifasPrevias, "utf8"));
    publicablesPrevias = previas.filter((t) =>
      SEDES.some((s) => t?.publicable?.[s])
    ).length;
  } catch {
    avisar(
      "No he podido leer el tarifas.json anterior para comparar cuántos precios había. " +
        "Sigo adelante, pero revisa el diff con más cuidado que de costumbre."
    );
  }
}

if (conPrecio === 0 && !publicablesPrevias)
  avisar(
    "Todavía no hay ninguna tarifa publicable: la web saldrá con las reparaciones " +
      "hacia WhatsApp. Cada fila que se rellene en el Sheets se publica sola en la " +
      "siguiente exportación, sin tocar código."
  );

console.log(`\n  Tarifario OnFix — exportación`);
console.log(`  ${"─".repeat(46)}`);
console.log(`  Origen              ${ENTRADA}`);
console.log(`  Modelos             ${modelos.length} (${modelos.filter((m) => m.activo).length} activos)`);
console.log(`  Reparaciones        ${reparaciones.length}`);
console.log(`  Filas de tarifa     ${tarifas.length}`);
console.log(
  `  Publicables         ${conPrecio} / ${tarifas.length}` +
    (publicablesPrevias === null ? "" : `   (antes: ${publicablesPrevias})`)
);
console.log(`  Plantillas WhatsApp ${Object.keys(plantillas).length}`);
console.log(`  Garantías           ${calidadesPolitica.length} / ${CALIDADES.length} calidades`);
console.log(`  Sedes activas       ${sedesActivas.join(", ") || "ninguna"}`);

if (avisos.length) {
  console.log(`\n  Avisos (${avisos.length}) — no bloquean la exportación:`);
  for (const a of avisos.slice(0, 15)) console.log(`    · ${a}`);
  if (avisos.length > 15) console.log(`    · … y ${avisos.length - 15} más`);
}

if (errores.length) {
  console.error(`\n  ✗ ${errores.length} error(es). No se ha escrito ningún archivo:`);
  for (const e of errores.slice(0, 25)) console.error(`    · ${e}`);
  if (errores.length > 25) console.error(`    · … y ${errores.length - 25} más`);
  console.error(
    `\n  La web sigue usando el JSON anterior. Corrige el Sheets y vuelve a ejecutarlo.\n`
  );
  process.exit(1);
}

// Lo que hay que proteger es no BORRAR precios que ya estaban publicados. Que
// todavía no haya ninguno es el estado de partida del proyecto y del
// lanzamiento con todo hacia WhatsApp, y no es un fallo.
if (conPrecio === 0 && publicablesPrevias > 0) {
  console.error(
    `\n  ✗ No queda ninguna tarifa publicable, y la exportación anterior tenía ` +
      `${publicablesPrevias}.` +
      `\n    Eso no es «todavía no hay precios»: es que algo ha borrado precios que ya ` +
      `estaban publicados.` +
      `\n    No se ha escrito ningún archivo. La web sigue con los últimos precios buenos.\n`
  );
  process.exit(1);
}

fs.mkdirSync(SALIDA, { recursive: true });
const escribir = (nombre, datos) => {
  const ruta = path.join(SALIDA, nombre);
  fs.writeFileSync(ruta, JSON.stringify(datos, null, 2) + "\n", "utf8");
  const kb = (fs.statSync(ruta).size / 1024).toFixed(1);
  console.log(`    ${ruta.padEnd(34)} ${kb} kB`);
};

console.log(`\n  Archivos escritos:`);
escribir("sedes.json", sedes);
escribir("modelos.json", modelos);
escribir("reparaciones.json", reparaciones);
escribir("tarifas.json", tarifas);
escribir("placa-base.json", placaBase);
escribir("servicios.json", servicios);
escribir("politicas.json", {
  calidades: calidadesPolitica,
  condiciones,
});
escribir("plantillas.json", plantillas);
escribir("meta.json", {
  generadoEl: new Date().toISOString(),
  origen: path.basename(ENTRADA),
  totales: {
    modelos: modelos.length,
    reparaciones: reparaciones.length,
    tarifas: tarifas.length,
    publicables: conPrecio,
  },
});

console.log(`\n  ✓ Listo. Revisa el diff, haz commit y despliega.\n`);
