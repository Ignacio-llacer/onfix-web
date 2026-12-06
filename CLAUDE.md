# OnFix — contexto del proyecto

Este archivo es la memoria del proyecto. Léelo entero antes de tocar nada. Si algo de aquí contradice lo que creas recordar, manda este archivo.

---

## 0. Dos reglas que van primero

### Identidad de git

Este repositorio pertenece a la cuenta personal del propietario, **no a la de su empresa**. Antes del primer commit, y antes de cualquier commit si hay duda:

```bash
git config user.email    # tiene que devolver el correo PERSONAL
git config user.name
```

Si devuelve un correo corporativo, **para y avísale**. No hagas el commit. En un repositorio público el correo queda en el historial y quitarlo obliga a reescribir el historial y forzar el push.

Tampoco uses `--global` para configurarlo: solo local a este repo.

### Nada de costes, márgenes ni B2B

**Este repositorio es público.** En él no entran nunca:

- costes de repuesto
- márgenes o beneficio
- el tarifario B2B por lotes (20–80 unidades)

Los precios de venta al público sí, porque ya se muestran en la web. Lo demás vive en archivos aparte que no se comparten ni se exportan. Si en algún momento parece que hace falta un dato así en el repo, la respuesta es que no hace falta: pregunta antes.

---

## 1. Qué es OnFix

Servicio técnico de iPhone con **un taller propio en Granada**: OnFix Granada. Hasta noviembre de 2026 hubo también un taller en Madrid, que ya no existe (ver «Una sola sede» en §4). Dos líneas de negocio:

1. **Reparación** de iPhone, con tarifario público.
2. **Compra de iPhone** a particulares, con tasación real.

No vende dispositivos ni accesorios. **No hay catálogo de producto ni carrito.** No lo añadas ni lo sugieras.

El canal de contacto principal es **WhatsApp**, no un formulario.

## 2. El objetivo

Sustituir el WordPress actual de `onfix.es` por una web en **Next.js**. El WordPress es una plantilla genérica de servicio técnico, lenta, cargada de plugins que no se usan y que no comunica nada de lo que OnFix hace bien.

La referencia de diseño y estructura es `konexphones.com` — mismo nivel de acabado, mismos flujos — **pero sin catálogo de producto**. Ojo: Konex no publica precios de reparación, solo un formulario de presupuesto. OnFix sí los publica, y eso es el diferencial. No copies su enfoque en esa parte.

## 3. Sitemap

```
/                        Inicio
/reparar                 Tarifario de reparaciones
/reparar/[reparacion]    Landing por tipo de reparación
/vender-tu-iphone        Compramos tu iPhone
/blog                    Blog (EN LA NAV PRINCIPAL, no en el footer)
/blog/[slug]             Artículo
/sobre-nosotros
/contacto
/aviso-legal  /privacidad  /cookies  /terminos-garantia   (footer)
```

## 4. Cómo funciona el tarifario

Esto es el corazón del proyecto. Detalle completo en `README-datos.md`.

**Fuente de datos.** Un Google Sheets privado. Se descarga como `.xlsx` a `data/`, y `npm run tarifario` genera los JSON en `src/data/`. Esos JSON se versionan en git; el `.xlsx` está en `.gitignore`.

La web **no** consulta Google en tiempo de ejecución. Importa los JSON directamente. Sin base de datos, sin CMS, sin llamadas de red para los precios.

**Dimensiones del precio.** El Sheets mantiene **seis precios** por reparación: tres calidades de repuesto (`original`, `premium`, `economica`) × dos sedes (`madrid`, `granada`). Los precios de cada sede son independientes: nunca derives uno del otro.

**Una sola sede.** OnFix ya no tiene taller en Madrid. La sede sigue en la hoja `Sedes` con `Activa = No`, así que el exportador la mantiene en los JSON y la web la ignora: `sedes` (en `src/lib/tarifario.ts`) solo trae las activas. Con una sola sede activa (`variasSedes === false`), la web no pinta selector de taller, no escribe la cookie `onfix_sede`, no manda al navegador precios de la sede inactiva y enseña una sola columna de precios. Si algún día se reactiva una segunda sede, todo eso vuelve sin tocar código. **Los textos de la web hablan de un solo taller en Granada**: no escribas «Madrid» ni «los dos talleres» en ningún texto.

**Cobertura.** Solo iPhone, desde iPhone X / 11 en adelante. 29 modelos × 15 reparaciones = 435 combinaciones. Cualquier otra marca o dispositivo no aparece en el tarifario y va directo a WhatsApp.

**El campo `publicable`.** En `tarifas.json`, cada registro trae `publicable: { madrid, granada }`. Ya combina tres condiciones: visible en esa sede, con al menos un precio en esa sede, y modelo activo. **Úsalo tal cual, y solo para sedes activas. No recalcules esa lógica en los componentes.**

**No todas las calidades aplican a todas las reparaciones.** Consulta `aplica` en `reparaciones.json`. Ejemplos: el laminado de pantalla solo existe en calidad original (se reutiliza el panel del cliente); la bandeja SIM solo en económica. Si una calidad no aplica, no la muestres ni con guión ni con «consultar».

## 5. Las dos vías de contacto

En cada reparación se muestran **a la vez**:

1. El **precio exacto** de las calidades disponibles.
2. Un **botón de WhatsApp** para dudas o casos que no encajan.

El precio no esconde el WhatsApp y el WhatsApp no sustituye al precio. No conviertas el precio en un «solicitar presupuesto».

El enlace de WhatsApp se construye con el número de la sede (`sedes.json`) y llega con el mensaje **ya escrito**: modelo, reparación, calidad y sede que el usuario había seleccionado. El cliente no repite lo que ya eligió. Las plantillas del mensaje están en la hoja `Sedes` del tarifario y salen en `sedes.json`.

## 6. Convenciones

**Stack.** Next.js con App Router. TypeScript. Sin CMS, sin base de datos. Exportación estática (`output: "export"`, sale a `out/`) desplegada en **Cloudflare Pages**, rama `main` = producción. Las redirecciones van en `public/_redirects`, no en `next.config.ts`.

**Dependencias.** Cada una se justifica. El problema de la web actual es precisamente el exceso de piezas que no aportan nada. `xlsx` va como `devDependency`: solo la usa el exportador, no el runtime.

**Rutas y slugs.** En español, minúsculas, sin acentos, separados por guión. Sin prefijo de idioma: la web es monolingüe. **El slug es la URL**: cambiar uno obliga a montar la redirección del antiguo.

**SEO.** Los títulos de `reparaciones.json` **no** incluyen la marca. La añade el layout con `title.template: '%s | OnFix'`. No la dupliques.

**Datos.** Los precios se cambian en el Sheets y se re-exportan. Nunca se escribe un precio a mano en el código, ni «temporalmente» para probar.

**Commits.** En español, en imperativo: `añade tarifario B2C`, `corrige slug de blog`.

**Tono de los textos.** Directo, sin superlativos vacíos. Se dice el precio, el plazo y la garantía.

## 7. Qué está hecho y qué no

Hecho, no lo rehagas:

- Sitemap — `docs/SITEMAP.md`
- Tarifario completo con su lógica — el `.xlsx`, precios pendientes
- Exportador `scripts/export-tarifario.mjs`, probado
- Textos SEO de las 15 reparaciones — están en el Sheets y en `docs/SEO-REPARACIONES.md`
- Journal de decisiones — `docs/JOURNAL.md`

Pendiente:

- Toda la web: no hay ni una línea de Next.js todavía
- Precios (los pone Luis; se lanzará primero con pantalla y batería y el resto a WhatsApp)
- Datos de las sedes: WhatsApp, direcciones, horarios
- Textos de la home y de Sobre nosotros
- Páginas legales
- Redirecciones de las URLs del WordPress actual

## 8. Cosas que no debes hacer

- **No inventes precios.** Ni de ejemplo en el código, ni en un mock, ni en un comentario. Si necesitas datos para desarrollar, dilo y se rellenan tres filas reales en el Sheets.
- **No inventes cifras de credibilidad.** Años de experiencia, número de reparaciones, valoraciones, nombres de maquinaria. Si un texto necesita un dato así y no lo tienes, deja un marcador visible tipo `[PENDIENTE: años]` y avísale. Un dato falso en la web es un problema suyo, no tuyo.
- **No añadas catálogo, carrito ni pasarela de pago.**
- **No metas `localStorage` ni almacenamiento de navegador** para los datos del tarifario: son estáticos y vienen del JSON.
- **No dupliques la lógica de `publicable`.**
- **No vuelvas a meter Madrid en la web**, ni en textos ni en datos que viajen al navegador. Está inactiva en el Sheets a propósito.

## 9. Actualizar los precios

```bash
# 1. En el Sheets: Archivo > Descargar > Microsoft Excel (.xlsx)
# 2. Guardar en data/OnFix_Tarifario_B2C.xlsx, sobrescribiendo
npm run tarifario
# 3. Revisar el resumen, commit del JSON, desplegar
```

Si el exportador encuentra un error grave no escribe nada y sale con código 1: la web se queda con los últimos precios buenos. Eso es intencionado, no lo ablandes.
