# OnFix — Journal del proyecto web

Diario, convenciones y registro de decisiones del rediseño de onfix.es.
Documento vivo: se actualiza a demanda. **Reconstruido el 25/07/2026** a partir del transcript de la conversación original.

---

## 1. Contexto

**Punto de partida.** onfix.es es un WordPress con plantilla genérica de servicio técnico de móviles. Problemas identificados: sin catálogo ni tarifario visible, sin identidad de marca ligada a iPhone, cargada de plugins que no se usan (accesibilidad, cookies, multi-idioma) que la hacen lenta. No comunica nada de lo que OnFix realmente hace bien: compraventa, tasación seria, taller con maquinaria de nivel.

**Referencia de diseño.** konexphones.com — e-commerce en Next.js con catálogo, flujo de venta con valoración instantánea, flujo de reparación, prueba social, blog SEO y WhatsApp. Hecha con Claude.

**Qué se copia y qué no.** Se copia la estructura, el nivel de acabado y los flujos. No se copia el catálogo de producto: OnFix no vende dispositivos (de momento).

**Qué es OnFix hoy:** repara, tiene tarifario de reparación, atiende por WhatsApp, compra iPhones a particulares. Dos sedes: Madrid y Granada.

---

## 2. Decisiones de proyecto

| # | Fecha | Decisión | Motivo |
|---|---|---|---|
| D-01 | — | Sin catálogo de producto en la web | OnFix no vende dispositivos todavía |
| D-02 | — | Stack: **migrar de WordPress a Next.js** | WP arrastra plugins que lo ralentizan; Claude Code trabaja con archivos de código reales, no contra la BBDD o el theme PHP de WP. Mejor SEO y mantenimiento más barato |
| D-03 | — | Trabajar con **cuenta personal Claude Pro**, no con la del trabajo | Higiene: la cuenta de empresa puede tener administradores con visibilidad sobre uso y contenido. Claude Code está incluido en Pro, no hace falta Max |
| D-04 | — | Blog en la **nav principal** | Es una apuesta de contenido, no un añadido |
| D-05 | — | WhatsApp como canal de contacto principal | Es como ya se opera |
| D-06 | — | `/vender-tu-iphone` **no** da precio automático | La tasación real es más granular que un selector; el selector capta y el cierre se hace por WhatsApp |
| D-07 | 25/07 | Tarifario B2C: **desde iPhone X / 11** | Cobertura realista del parque de dispositivos que entra en taller |
| D-08 | 25/07 | En web: **precio exacto** por reparación × modelo × calidad de repuesto | Transparencia como diferencial; nada de "consultar precio" |
| D-09 | 25/07 | Tarifario solo iPhone. Cualquier otra marca o dispositivo → WhatsApp | Foco. Evita mantener un tarifario que no se puede sostener |
| D-10 | 25/07 | La hoja `Tarifario B2C` **es** la fuente de datos de la web, no un documento aparte | Evita mantener los precios en dos sitios. Cada fila lleva ya sus slugs resueltos |
| D-11 | 25/07 | El tarifario B2B **no** alimenta la web | Su unidad de precio es el lote y su cliente es una tienda, no un particular |
| D-12 | 25/07 | Convención de color en los Excel: el significado va en el **fondo**, no en el color de la letra | Legibilidad. La convención de modelo financiero (azul input / verde enlace) no se lee bien en tablas grandes |
| D-13 | 25/07 | **Los precios NO son iguales en Madrid y Granada.** Seis precios por reparación: 3 calidades × 2 sedes | Realidad operativa de las dos sedes |
| D-14 | 25/07 | Visibilidad por sede, no global: una reparación puede ofrecerse en Madrid y no en Granada | Mismo motivo (maquinaria y capacidades distintas por taller) |
| D-15 | 25/07 | El tarifario vive en **Google Sheets**, privado, compartido solo con quien edita | Luis toca precios sin tocar código |
| D-16 | 25/07 | La web **no lee el Sheets en directo**: se exporta a JSON y el JSON se versiona en el repo | Historial de cada cambio de precio en git, posibilidad de volver atrás, y la web no se cae si el Sheets se rompe. Coste cero |
| D-17 | 25/07 | Repositorio **público** | Menos fricción. Obliga a que en el repo no haya nunca costes, márgenes ni B2B |
| D-18 | 25/07 | Doble vía en el tarifario: **precio exacto + botón de WhatsApp**, visibles a la vez | El precio da confianza; el WhatsApp recoge los casos que no encajan. Ninguno sustituye al otro |
| D-19b | 26/07 | El contexto del proyecto vive en el **repo** (`CLAUDE.md` + `docs/`), no en la cuenta de Claude | Permite cambiar de cuenta sin perder nada, y sobrevive al reinicio de sesión |
| D-19 | 25/07 | El repositorio se crea con una **cuenta personal**, no con la del trabajo | Misma lógica que D-03. Ojo: hay que fijar `git config user.email` a la personal, o el correo del trabajo queda en los commits de un repo público |
| D-20 | 28/07 | Landings por reparación **en el lanzamiento**, las 15 | Los 60 textos SEO ya están escritos: dejarlas para después sería tirar trabajo hecho. Cierra la pregunta que quedaba abierta en el sitemap |
| D-21 | 28/07 | Una reparación sin precio publicado va con **`noindex, follow`**, derivado del dato | Una página que promete «precio por modelo» y no lo da es el enfoque de Konex que decidimos no copiar (D-08). Se vuelve indexable sola cuando llega el precio: no hay bandera que nadie tenga que acordarse de quitar |
| D-22 | 28/07 | La sede se recuerda en una cookie funcional `onfix_sede`, y **el HTML lleva las dos sedes siempre** | Si el HTML solo sirviera Madrid, los precios de Granada no se indexarían nunca. La cookie solo decide qué columna se destaca; sin cookie se muestran las dos igual. Nada se oculta, así que tampoco hay parpadeo al hidratar |
| D-23 | 28/07 | Ni sede en la ruta (`/granada/reparar/…`) ni en la URL (`?sede=…`) | La ruta duplicaría las 15 landings a 30 casi idénticas y contradice el sitemap; el parámetro fragmenta URLs y obliga a mantener canonicals sin ganar nada. El SEO local se resolverá con `/madrid` y `/granada`, que sí tendrán contenido distinto (dirección, horario, mapa, teléfono) |
| D-24 | 28/07 | La cookie no se lee con `cookies()` en servidor: se resuelve en cliente | `cookies()` convertiría las rutas en dinámicas y se perdería la generación estática |
| D-25 | 28/07 | Se lanza **con todos los precios hacia WhatsApp** y cada fila se publica sola al rellenarse | `publicable` es por modelo × reparación × sede, así que la web nace en estado mixto y se rellena con un `npm run tarifario` + commit, sin tocar código. Luis no tiene que entregar 2.610 números antes de que arranque nada |
| D-26 | 28/07 | Se afina la regla de «cero publicables» del exportador en lugar de ablandarla | Aborta si los publicables caen a cero **habiendo tenido alguno antes**, que es lo que de verdad protege (no borrar precios buenos). Que no haya ninguno nunca es solo un aviso: era el estado de partida y es el estado de lanzamiento de D-25, y la regla anterior lo trataba como catástrofe e impedía lanzar |
| D-27 | 28/07 | Dirección visual: **grafito y luz cálida**, con el ámbar de la madera como único acento | Sacado del render del local: pared de listones negra, madera clara, LED cálido, suelo beige. El color de acción es la propia tinta —botones oscuros, como el mostrador— y el ámbar queda para foco y estado activo. Descartado el azul: la identidad no tiene ni una gota. El verde se reserva a WhatsApp y no se usa en nada más |
| D-28 | 28/07 | Tailwind v4, con un único bloque `@theme` de tokens | Dependencia de build, cero JS en runtime. Con 12 rutas evita que los estilos se desincronicen, y cuando llegue el manual de marca solo hay un archivo que tocar |
| D-29 | 28/07 | `plantillas.json` aparte, no dentro de `sedes.json` | Las plantillas viven en la hoja `Sedes` pero son otro concepto —copy del mensaje, no datos del taller— y son comunes a las dos sedes. Meterlas dentro obligaría a cambiar `sedes.json` de array a objeto |
| D-30 | 28/07 | Dos plantillas de reparación: con precio y **sin** precio | La plantilla original dice «He visto el precio de {precio} en la web». Sin precios publicados esa frase sería falsa en el 100% de los mensajes desde el día del lanzamiento |
| D-31 | 29/07 | **Cada celda de precio es un taller**: su precio, su garantía y su propio botón de WhatsApp | El mensaje necesita sede + calidad. Poniendo el botón dentro de la celda, las dos salen implícitas de dónde pulsa el cliente: no hay que pedirle un paso extra ni arriesgarse a mandar el mensaje con la sede equivocada |
| D-32 | 29/07 | Las funciones puras van en `formato.ts` y `mensaje.ts`, separadas de `tarifario.ts` | `tarifario.ts` importa `tarifas.json`, que son 228 kB. Si un componente de cliente importara de ahí, ese JSON acabaría en el bundle del navegador. Verificado: cero ids de tarifa en los chunks de cliente |
| D-33 | 29/07 | La tabla completa se renderiza en **servidor**, dentro de un `<details>` | Los precios tienen que estar en el HTML como texto, no solo en el payload de un componente de cliente: es lo que lee un rastreador y lo que funciona si el JavaScript no carga. El `<details>` evita duplicar visualmente el bloque del selector, y su contenido sigue en el DOM |
| D-34 | 29/07 | El selector de modelo ofrece **los 29 modelos**, no solo los que tienen precio | Un modelo sin precio publicado sigue teniendo su camino a WhatsApp. Es justo lo que permite lanzar con 434 de 435 filas pendientes |
| D-35 | 29/07 | El resaltado de sede lo hace el **CSS** con `data-sede`, y **resalta en lugar de atenuar** | Cambiar de sede no vuelve a renderizar ninguna tabla. Y atenuar la sede no elegida bajaría el contraste de un precio, que es el dato que la gente viene a leer |
| D-36 | 29/07 | El horario vive en **una sola celda** con formato estricto, y se interpreta en la web | Una celda se edita y se pega de un vistazo; siete columnas no. De ese formato salen a la vez el horario agrupado que lee una persona y el `openingHoursSpecification` de schema.org, que no se puede sacar de una frase escrita a mano. El exportador valida el formato, así que una errata falla al exportar y no en la web |
| D-37 | 29/07 | **Dos `LocalBusiness`**, uno por sede | Son dos negocios con dirección, teléfono y horario distintos. Es lo que Google necesita para el SEO local de cada ciudad, y el paso previo a las futuras páginas `/madrid` y `/granada` |
| D-38 | 29/07 | En el `sitemap.xml` solo entra lo indexable | Incluir una URL con `noindex` es contradecirse y Search Console lo marca como error. Se deriva del mismo dato que el `noindex`, así que se rellena solo |
| D-39 | 29/07 | Blog en markdown dentro de `content/blog`, con `gray-matter` y `marked` | Publicar un artículo es un commit y su historial es el de git: misma decisión que con los precios y por los mismos motivos. Las dos dependencias son de build y no llegan al navegador |
| D-41 | 08/11 | **OnFix pasa a una sola sede: Granada.** Madrid queda en el Sheets con `Activa = No` y la web la ignora | El taller de Madrid ya no existe. Desactivar en lugar de borrar no obliga a rehacer el esquema del Sheets ni el exportador, y si se reabre una segunda sede la web la recupera sin tocar código |
| D-40 | 29/07 | Frontmatter `borrador: true` = visible en `npm run dev`, fuera de producción | Permite escribir y revisar en local sin publicar, y sin que un borrador a medias se cuele en el sitemap |

---

## 3. Convenciones

**Stack y despliegue**
- Next.js (App Router). Contenido en archivos, no en base de datos.
- Git como control de versiones. Commits en español, en imperativo: `añade tarifario B2C`, `corrige slug de blog`.
- Despliegue en Vercel. Rama `main` = producción.
- Cero plugins innecesarios. Cada dependencia se justifica.

**Rutas y slugs**
- Slugs en minúscula, sin acentos, separados por guión: `pantalla-completa`, `iphone-14-pro-max`.
- Rutas en español, sin `/es/` ni prefijo de idioma (la web es monolingüe).

**Datos**
- El tarifario vive en un único archivo fuente (el Excel), que se exporta a JSON/CSV para la web. No se escriben precios a mano en el código.
- Un cambio de precio se hace en el Excel y se re-exporta. Nunca al revés.

**Contenido**
- Tono: directo, sin adornos ni superlativos vacíos. Se dice el precio, el plazo y la garantía.
- Cada precio de la web va acompañado de qué calidad de repuesto incluye y qué garantía lleva.

**Excel / hojas de datos**
- Todo el texto en negro. El significado se codifica con el fondo: amarillo = rellenar, azul claro = calculado, gris = no aplica.
- Cabecera azul pizarra con texto blanco, fila congelada.
- Tablas largas: banda de tono alterno y línea gruesa al inicio de cada bloque lógico.
- Columnas técnicas (slugs, categorías, metadatos) al final y agrupadas, para poder colapsarlas.
- Lo que el humano rellena va a la izquierda; lo que consume la máquina, a la derecha.

**Contrato de datos del tarifario (Google Sheets → Next.js)**
- La cabecera de `Tarifario B2C` está en la **fila 4**; los datos empiezan en la **fila 5**. El exportador depende de eso: no se insertan filas por encima.
- No se renombra la hoja ni se reordenan las columnas.
- Modelos y reparaciones se renombran solo en sus hojas de catálogo, que es de donde salen los slugs.
- El slug es la URL. Cambiar un slug implica montar una redirección de la antigua.
- Fila sin precio en una sede = no se publica para esa sede, aunque esté marcada como visible.

**Este journal**
- Se actualiza cuando se cierra una decisión, no cuando se discute.
- Las decisiones se numeran (`D-xx`) y no se borran: si se revierten, se añade una nueva fila que lo diga.

---

## 4. Riesgos y avisos abiertos

- **El cambio de marca a OnFix está hecho solo en la web.** Comprobado el 29/07 pulsando los botones de WhatsApp de verdad: los dos números son correctos y los dos mensajes llegan con el precio de su sede, pero el perfil que ve el cliente no dice OnFix.
  - **Granada:** el perfil de WhatsApp Business se llama «TyP mobile» y tiene el logo de Tornillo y Pantalla. La ficha de Google Business también sigue como «Reparación de Móvil TyP», y esa ficha es la que trae el SEO local de Granada.
  - **Madrid:** el número no tiene perfil de empresa, así que en el chat solo sale el número. Hay que migrar a WhatsApp Business con nombre, logo, dirección y horario.
  - **Por qué importa:** el desajuste aparece justo después de ver el precio y pulsar para preguntar, que es el momento de máxima duda. En Granada parece que has llegado a otro negocio; en Madrid, que escribes a un particular.
  - Nada de esto se arregla desde el repositorio. El cambio de nombre en WhatsApp puede entrar en revisión, así que conviene hacerlo con margen antes de lanzar.

- **Posicionamiento fiscal/comercial (Wallapop).** Hoy se opera como vendedor particular y se evita a propósito el sello "Shop" para no aceptar devoluciones de 14 días. Una web con aspecto de marca empuja de facto hacia el estatus de tienda. No es un impedimento — es el objetivo a futuro — pero conviene que la transición sea una decisión, no un efecto colateral de la web.
- **Precios pendientes de Luis.** Toda la estructura de tarifario está lista; los importes los pone Luis. La web no puede lanzarse con "consultar precio" en las celdas.
- **Volatilidad de precios.** El mercado de repuestos se mueve. Revisión del tarifario cada ~60 días.

---

## 5. Estado de las piezas

| Pieza | Estado |
|---|---|
| Sitemap | ✅ Cerrado — `SITEMAP.md` (reconstruido, pendiente de confirmar) |
| Journal | ✅ Este documento |
| Tarifario B2B (lotes) | ✅ Estructura lista, precios vacíos — `OnFix_Tarifario_B2B.xlsx` |
| Tarifario B2C (web) | ✅ Estructura y lógica listas, precios vacíos — `OnFix_Tarifario_B2C.xlsx` |
| Textos SEO de las 15 reparaciones | ✅ Escritos, en el Sheets y en `SEO-REPARACIONES.md` |
| Exportador Sheets → JSON | ✅ `scripts/export-tarifario.mjs`, probado |
| Textos de valor (home) | ⬜ Pendiente — falta material real |
| Texto "Sobre nosotros" | ⬜ Pendiente — falta material real |
| Enfoque editorial del blog | ⬜ Pendiente |
| Esqueleto de la web (FASE 1) | ✅ Next.js, layout, navegación, 12 rutas |
| Tarifario en la web (FASE 2) | ✅ `/reparar` y las 15 landings, verificado de punta a punta |
| Resto de páginas (FASE 3) | ✅ contacto, venta, garantía, home, sobre nosotros, blog, sitemap |
| **Dirección visual** | ⛔ **Rechazada por Ignacio el 29/07.** Pendiente de concretar qué cambiar |
| Logotipo en la web | ⬜ Pendiente del SVG. De momento la marca es texto |
| Redirecciones del WordPress | ⬜ Pendiente del listado de URLs vivas |
| Tramos de estado en `/vender-tu-iphone` | ⬜ Pendiente de confirmar con el taller |
| Textos legales | ⬜ Pendientes de asesor. La estructura está y los marcadores dicen qué falta |

### Datos que faltan en el Sheets para desbloquear la FASE 2

| Dato | Hoja | Gravedad |
|---|---|---|
| WhatsApp de Madrid `34603343065` y Granada `34602538863` | `Sedes` | **Error: bloquea la exportación** |
| Al menos un precio real | `Tarifario B2C` | Aviso, pero sin precios no hay tarifario que enseñar |
| Meses de garantía: 12 / 6 / 3 | `Políticas` | Aviso — el precio va siempre con su garantía |
| Plantilla `Reparación sin precio` | `Sedes` | Aviso — sin ella el mensaje miente |
| Dirección, teléfono, horario, mapa y email | `Sedes` | Aviso — `/contacto` se queda vacía |

---

## 6. Registro

**08/11/2026 — una sola sede: Granada**
- OnFix deja el taller de Madrid y pasa a ser OnFix Granada (D-41).
- `sedes.json`: Madrid con `activa: false`. `reparaciones.json`: las 15 descripciones SEO dejan de nombrar Madrid. `politicas.json`: la condición de precios ya no habla de diferencias entre sedes. **Son ediciones a mano de JSON generados**: el Sheets tiene que llevar los mismos cambios antes de la próxima exportación, o los deshará.
- Código: `variasSedes` en `tarifario.ts`. Con una sola sede no se pinta el selector de taller (cabecera, menú móvil, tarifario), no se escribe la cookie, la página de cookies dice que no hay ninguna, las rejillas de precio pasan a una columna y la tabla completa pierde la fila de cabecera por sede. Una cookie `onfix_sede=madrid` que quede de antes se ignora en lugar de dejar los precios en «a consultar».
- Los precios de la sede inactiva ya no viajan al navegador en las landings de reparación.
- Textos: home, /reparar, landings, contacto, sobre nosotros, vender, pie, cabecera, blog y metadatos hablan de un solo taller en Granada.
- Verificado con build de producción: ninguna ruta tiene «Madrid» en el texto visible, y revisado a 1440 px y a 390 px.

**02/08/2026 — verificar es mirar la página, no leer el HTML**

Ignacio lo pide expresamente después de que se colaran varios fallos dados por verificados. Todos eran invisibles leyendo el código y evidentes en pantalla: la home en blanco al navegar, las tres columnas del tarifario a alturas distintas, «Pantalla» duplicado en el índice, el explorador arrancando en un modelo sin precio, y el zoom del despiece dejando la pieza fuera de cuadro.

**Norma:** antes de dar por bueno un cambio visual, renderizar y mirar. A 390 px y a ancho de escritorio, porque los fallos de una anchura no se ven en la otra, y capturando también los estados que dependen de interacción.

Se monta Playwright **en el directorio temporal, nunca como dependencia del proyecto**, con un script que captura el visor en cada una de las 15 reparaciones, las páginas completas en las dos anchuras, y el caso de navegar sin refrescar. Además mide el `scrollWidth` (para cazar desbordes horizontales), el porcentaje del aparato que queda dentro del visor, y recoge la consola.

Con eso salieron dos fallos más que no había visto: un **error de hidratación** —el script del `<head>` añade atributos al `<html>` antes de que React hidrate— y un texto duplicado, «Garantía 1 año de garantía».

**29/07/2026 — dirección visual: segundo intento, prototipo aparte**

Tras el rechazo de la primera dirección, Ignacio pasa referencias —holguinconsulting.com, obsidianintelligence.ai, atonwebsites.com, racescout.ai— y un brief: animada e interactiva, un esquema del iPhone que **gire a la trasera** cuando la reparación es de detrás y **haga zoom a las lentes** cuando es de las lentes, texto que haga *pop*, **menos tablas**. Una sola regla dura: **paleta de negros, blancos y grises**. Sin tipografía ni paleta impuestas más allá de eso.

De las cuatro referencias, **obsidianintelligence.ai es la más cercana** a lo que describe: pasos numerados, etiquetas técnicas en mono y mayúsculas, revelado con el scroll y una pieza central que cambia de estado al interactuar.

**Se monta un prototipo aparte antes de tocar las 29 páginas**, para no reescribir la web dos veces sobre una suposición:

> https://claude.ai/code/artifact/0366abc6-2962-4772-924b-bd2212eb843b

Concepto: **el manual de servicio**. El móvil es un dibujo a línea en SVG con transformaciones 3D de CSS, no un render. Tres motivos, en orden de peso:

1. **Un render fotorrealista de un iPhone es imagen comercial de Apple**, y son agresivos con eso en webs de reparación de terceros. Una ilustración técnica no.
2. Cero librerías 3D en una web que es móvil primero: pesa kilobytes y es nítido a cualquier tamaño.
3. Monocromo es el idioma nativo de un plano, así que la regla de paleta deja de ser una limitación. **El acento es la luz**: la pieza que se sustituye se ilumina y el resto baja a gris.

Composición propuesta: **página clara con un instrumento oscuro dentro** (el visor), no toda la web a negro — por donde van Aton y RaceScout. Los precios dejan de ser rejilla: cada calidad es un bloque con los dos talleres, y siguen siendo texto real en el HTML.

**Reacción de Ignacio: «no está mal».** Aprobación tibia, **no confirmada**. No dar la dirección por cerrada.

Tres preguntas abiertas antes de llevarlo al Next.js:

1. ¿Vale la dirección del prototipo?
2. ¿Página clara con visor oscuro, o web entera oscura como Obsidian?
3. ¿El verde de WhatsApp se queda fuera? La regla de monocromo lo excluye, pero es el único sitio donde el color hace un trabajo real: reconocimiento instantáneo en el punto de conversión.

**29/07/2026 — FASE 3: el resto de la web**

Montadas `/contacto` con las dos sedes, `/vender-tu-iphone`, `/terminos-garantia` con los datos reales del tarifario, la home, `/sobre-nosotros`, el blog leyendo markdown de `content/blog`, y `sitemap.xml` + `robots.txt`. **29 páginas, todas estáticas**: no queda ninguna ruta que se renderice en tiempo de petición.

**El horario, de una celda a datos de verdad.** `src/lib/horario.ts` interpreta la celda del Sheets y produce las dos cosas que hacían falta: el horario agrupado que lee una persona y el `openingHoursSpecification` de `LocalBusiness`. El agrupado sale del dato, no escrito a mano — Madrid da «Lunes a jueves» junto y el viernes aparte porque cierra a las 22:00; Granada separa el miércoles porque es continuo. Y el exportador ahora valida el formato: día desconocido, día repetido, tramo mal escrito o tramo que cierra antes de abrir son **errores**.

Dos `LocalBusiness` y no uno: son dos negocios con dirección, teléfono y horario distintos, y es lo que Google necesita para el SEO local de cada ciudad. 11 tramos por sede.

**El sitemap no se contradice con el `noindex`.** Solo entra lo indexable, así que de las 15 landings solo aparece `pantalla-completa`. Pedirle a Google que indexe en el sitemap una URL que lleva `noindex` es un error que marca Search Console. Se rellena solo cuando lleguen los precios.

**El blog, sin CMS.** Un artículo es un archivo `.md` en `content/blog`, así que publicarlo es un commit y su historial es el de git — la misma decisión que con los precios. Dos dependencias nuevas, las dos de build y ninguna en el navegador: `gray-matter` (75 kB) para el frontmatter y `marked` (465 kB) para el markdown. El formato está documentado en `content/blog/_LEEME.md`; los archivos que empiezan por `_` se ignoran.

Queda un artículo de ejemplo con `borrador: true`: se ve con `npm run dev` pero no se publica, no entra en el sitemap y lleva `noindex, nofollow`. Está escrito **solo con textos que ya existían** en la hoja `Políticas` y en los textos SEO. Es un borrador para revisar o borrar, no contenido aprobado.

`/vender-tu-iphone` no da precio (D-06) y lo explica en la propia página en lugar de dejar al visitante preguntándose por qué. Los cinco tramos de estado del dispositivo están **pendientes de confirmar con el taller**: son los que cualquiera reconoce en su móvil, no una escala de tasación.

**29/07/2026 — FASE 2: el tarifario**

Entran en el Sheets los dos WhatsApp, los horarios de las dos sedes, las garantías (12 / 6 / 3 meses), la cuarta plantilla y las URLs de Maps limpias. Se decide no mostrar email y se quita su aviso del exportador: un aviso que nadie va a atender enseña a ignorar los avisos.

**Primer precio real:** pantalla completa del iPhone 14 — Madrid 159 / 129 / 99, Granada 139 / 109 / 79. Diferencia constante de 20 €.

Montado el tarifario: `/reparar` con las 15 reparaciones agrupadas por categoría y su «precio desde» de las dos sedes, y las 15 landings `/reparar/[reparacion]` prerenderizadas con el metadata desde los textos SEO del Sheets. 27 páginas estáticas en total.

Verificado, no supuesto:

- **Las seis columnas no se cruzan.** Extraído el HTML servido de `/reparar/pantalla-completa`: Madrid 159/129/99 y Granada 139/109/79, cada una en su columna. Era el error que más preocupaba y ahora es comprobable porque los números de las dos sedes son distintos.
- **El `noindex` sale del dato.** `pantalla-completa` → `index, follow`; las otras 14 → `noindex, follow`. Cambia solo cuando llegue el precio.
- **Los seis mensajes de WhatsApp** salen con su número de sede y su precio correctos, sin ningún hueco `{}` sin rellenar. El caso sin precio no menciona ningún precio.
- **El bundle de cliente está limpio:** cero ids de tarifa en los chunks. Las 228 kB de `tarifas.json` no llegan al navegador.
- **El «precio desde»** coge el mínimo de las publicables: 99 € Madrid, 79 € Granada, que es la económica.

Pendiente de mirar: el nombre de reparación entra en el mensaje tal cual, y «la reparación de pantalla (cambio completo)» queda algo torpe dentro de la frase. Se arreglaría con una columna de nombre corto en la hoja `Reparaciones`.

**29/07/2026 — la FASE 1 funciona pero el diseño NO está aprobado**

Ignacio la ve en local y responde: «no me gusta nada lo que has hecho, pero funciona». El objetivo de la noche —abrir algo de OnFix en localhost— se cumple; la dirección visual queda **rechazada y pendiente de concretar**. Falta saber si el rechazo es a la dirección visual en sí (grafito + ámbar, D-27) o a que el esqueleto está vacío y lleno de andamios y marcadores. Son dos arreglos completamente distintos: uno es rehacer los tokens, el otro desaparece solo al entrar el contenido.

**No dar por bueno el diseño en la siguiente sesión.** D-27 y D-28 quedan en revisión.

**28/07/2026 — FASE 1: esqueleto**

Se comprueba `git config user.email`: `llacerignacio5@gmail.com`, personal y local al repo. Correcto.

Montado el proyecto: Next.js 16.2.12 con App Router, React 19.2.8, TypeScript, Tailwind v4. `xlsx` como devDependency y `npm run tarifario`. Layout raíz con `title.template: '%s | OnFix'`, Geist Sans y Geist Mono autoalojadas, salto al contenido, cabecera con la navegación (Blog incluido) y menú móvil accesible, pie con las cuatro legales. Las 12 rutas del sitemap navegan; 10 se prerenderizan y las 2 dinámicas pasarán a estáticas con `generateStaticParams` en sus fases.

Dos tropiezos técnicos y su solución, para que no se repitan:

- **TypeScript 7 no es compatible** con el chequeo de tipos de Next 16.2.12 (`does not provide the compiler API required by Next.js`). Se fija TypeScript 6. La alternativa era el flag experimental `useTypeScriptCli`, y no compensa.
- **Turbopack tomaba como raíz `C:\Users\llace`**, porque ahí hay un `package-lock.json` suelto. Se fija `turbopack.root` en `next.config.ts` para no depender de qué haya por encima del directorio del proyecto.

`npm audit` reporta 4 vulnerabilidades altas: `postcss` y `sharp` son transitivas de Next y su «arreglo» es bajar Next a la versión 9, y `xlsx` no tiene versión corregida en el registro de npm. Las tres son de build, no de runtime, y `xlsx` solo se ejecuta en local sobre un archivo que descargamos nosotros. No se toca.

**Arreglos en el exportador**, que estaba marcado como probado pero se había quedado atrás respecto al Sheets:

- **Fallo real corregido.** La hoja `Sedes` tiene dos bloques y el exportador leía la hoja entera como si todo fueran sedes: las seis filas del bloque de mensajes acababan dentro de `sedes.json` como sedes fantasma con `activa: false`. Ahora los bloques se separan por su rótulo, no contando filas — comprobado que hay dos filas vacías de por medio, así que los índices del array no coinciden con los del Sheets y contar filas nunca habría sido fiable.
- Se exportan las plantillas de WhatsApp a `plantillas.json`, con validación de los huecos entre llaves.
- Se exportan las condiciones generales de la hoja `Políticas`, que se estaban tirando. Son seis, no cuatro, y la sexta ya trae un `[PENDIENTE]` escrito en el Sheets: el plazo de recogida del dispositivo.
- Se exporta el email de cada sede, en una columna nueva añadida a la derecha de *Activa*.
- La validación del WhatsApp exige `34` y nueve dígitos. **Un número nacional de nueve dígitos pasaba la validación anterior** y producía un enlace de `wa.me` roto sin quejarse. Es exactamente lo que había pasado con el número de Granada.
- Se valida que las calidades de `Políticas` correspondan a las del tarifario, para que un renombrado no deje la web sin garantía en silencio.

Verificado con un fixture en un directorio temporal, con los datos reales de las sedes y **sin ningún precio**: la exportación completa sale con código 0 y las nueve salidas correctas. Verificado también que la protección nueva aborta cuando los publicables caen de 1 a 0, y que el número sin prefijo falla con el número corregido en el mensaje.

**26/07/2026**
- Se monta el `CLAUDE.md` y el prompt inicial para arrancar en Claude Code.
- Decisión de arranque: se empieza con la cuenta de empresa durante dos días y se cambia a Pro personal el lunes. Se deja constancia de que las sesiones de esos dos días quedan en la cuenta corporativa y que el cambio posterior no las elimina. Lo que se expone no son los precios (van a un repo público de todos modos) sino el hecho del proyecto.
- Mitigación adoptada: todo el contexto en el repo, para que el cambio de cuenta no cueste nada.

**25/07/2026**
- Se detecta que los 6 Excel subidos del tarifario B2B son el mismo archivo (hash MD5 idéntico), no versiones distintas.
- Se aclara la distinción crítica: el tarifario B2B (lotes de 20–80 unidades, con columna de mano de obra para cuando el repuesto lo aporta el cliente) **no sirve** como fuente de precios para la web. La web necesita un tarifario B2C independiente. No se puede derivar uno del otro.
- Se reconstruyen sitemap y journal, perdidos al reiniciarse la sesión.
- Se crea la estructura del tarifario B2C con tres niveles de calidad de repuesto.
- Se rediseña el formato gráfico del tarifario B2C: el color pasa de la letra al fondo, columnas reordenadas (humano a la izquierda, técnico a la derecha y colapsable), bandas por bloque de reparación.
- Se añaden al tarifario los campos que faltaban para poder generar la web: `Precio desde` por reparación (automático) y los cuatro textos SEO de cada landing `/reparar/[slug]`.
- Se abre una pregunta con impacto en el esquema de datos: ¿el precio es el mismo en Madrid y en Granada? Si no lo es, hay que duplicar las tres columnas de precio por sede antes de que Luis empiece a rellenar.
- **Los precios difieren entre Madrid y Granada.** Se rehace el esquema del tarifario a seis columnas de precio (3 calidades × 2 sedes) y se desdobla también la visibilidad, el «precio desde», la placa base y los servicios. Se hace antes de que Luis rellene nada: con 800 celdas ya puestas, rehacerlo habría sido un problema.
- Se añade al final de la rejilla un bloque de comprobaciones que cuenta precios pendientes y detecta reparaciones con precio en una sede y no en la otra.
- Se decide que el tarifario vive en Google Sheets y se documenta el contrato de datos con la web.
- Se escribe el exportador `scripts/export-tarifario.mjs`: lee el xlsx descargado del Sheets y genera los JSON en `src/data/`. Validado contra el archivo real. Si detecta un error grave no escribe nada y la web se queda con el JSON anterior.
- Se añade la hoja `Sedes` al tarifario: WhatsApp, dirección, horario y mapa de cada taller, más las plantillas del mensaje prerellenado de WhatsApp.
- La regla de no mezclar costes, márgenes ni B2B queda escrita **dentro del propio Sheets**, en rojo y como primer bloque del LÉEME. Guardarla solo en una conversación no sirve: quien abre la hoja no lee la conversación.
- Se escriben los 60 textos SEO (15 reparaciones × 4 campos) directamente en el Sheets, que es de donde los lee el exportador. Copia en `SEO-REPARACIONES.md` para revisarlos con comodidad.
- Convención: el título SEO **no** incluye la marca; la añade Next.js con `title.template` en el layout.
- **Aprendizaje operativo:** el sistema de archivos se reinicia entre sesiones. Journal, sitemap y tarifarios hay que descargarlos y volver a subirlos al empezar cada sesión, o guardarlos en el repositorio de git en cuanto exista.
