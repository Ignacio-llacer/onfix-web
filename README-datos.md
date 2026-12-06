# Datos del tarifario

Cómo llegan los precios de reparación desde el Google Sheets hasta la web.

## Regla que no se salta nunca

**En el Sheets del tarifario y en este repositorio no hay costes de repuesto, ni márgenes, ni el tarifario B2B por lotes.**

Este repositorio es público. Todo lo que entre aquí es información publicada, y no hay forma de retirarla del todo una vez subida. Los precios de venta al público no son un problema: ya se muestran en la web. Un coste o un margen sí. Los costes, los márgenes y el B2B viven en archivos aparte que no se comparten ni se exportan.

Si alguna vez hace falta un dato así en el repositorio, la respuesta es que no hace falta.

## De dónde salen los precios

El origen es un único Google Sheets: **OnFix — Tarifario B2C**. Está compartido solo con quien tiene que editarlo y no está publicado en internet. La web no lo lee en directo: los precios se exportan a JSON y ese JSON se versiona aquí.

Se hace así a propósito:

- Cada cambio de precio queda como un commit: se ve qué cambió, cuándo y se puede volver atrás.
- Si alguien borra media columna del Sheets sin darse cuenta, la web sigue sirviendo los últimos precios buenos.
- No hay credenciales de Google que gestionar ni servicio externo del que depender.
- No cuesta nada.

El precio a pagar es que un cambio de tarifa necesita ejecutar un comando. Como los precios se revisan cada ~60 días, es asumible.

## Actualizar los precios

```bash
# 1. En el Sheets:  Archivo > Descargar > Microsoft Excel (.xlsx)
# 2. Guardar el archivo en data/OnFix_Tarifario_B2C.xlsx, sobrescribiendo
# 3. Generar los JSON
npm run tarifario
# 4. Revisar el diff, hacer commit y desplegar
git diff --stat src/data
git add src/data && git commit -m "actualiza tarifario"
```

El `.xlsx` está en `.gitignore`: solo se versiona el JSON, que sí produce diffs legibles.

## Qué comprueba el exportador

Si encuentra un **error**, no escribe nada y termina con código 1. La web se queda con el JSON anterior:

- Un modelo o una reparación de la rejilla que no existe en su hoja de catálogo.
- Un slug duplicado.
- Un precio puesto en una calidad que no aplica a esa reparación.
- Una reparación sin ninguna calidad marcada como aplicable.
- Un WhatsApp que no sea `34` seguido de nueve dígitos. Si el valor son nueve dígitos sueltos, el mensaje sugiere el número con el prefijo puesto: un número nacional sin prefijo pasaba la validación antigua y producía un enlace de `wa.me` roto sin que nadie se enterase.
- Un email con una pinta que no es de email.
- Una plantilla de WhatsApp con un hueco inexistente, o `reparacion-sin-precio` conteniendo `{precio}`.
- Una calidad de la hoja `Políticas` que no corresponda a ninguna del tarifario (señal de que se ha renombrado).
- **Que los publicables caigan a cero habiendo tenido alguno en la exportación anterior.** Eso no es «todavía no hay precios»: es que algo ha borrado precios que ya estaban publicados. Que no haya ninguno *nunca* es solo un aviso, porque es el estado de partida del proyecto y del lanzamiento con todo hacia WhatsApp.

Si encuentra un **aviso**, exporta igualmente y lo cuenta por consola:

- Reparaciones sin textos SEO.
- Reparaciones marcadas visibles pero sin precio (no se publican).
- Precios puestos en una sede y no en la otra.
- Sedes sin dirección, horario, mapa o email.
- Falta de la plantilla `reparacion-sin-precio`.
- Meses de garantía o condiciones generales sin rellenar.
- Que todavía no haya ninguna tarifa publicable.

## Archivos generados

Todos en `src/data/`, y todos se importan directamente en los componentes: no hay llamadas de red ni base de datos.

| Archivo | Contenido |
|---|---|
| `tarifas.json` | Una entrada por modelo × reparación, con los seis precios y si es publicable en cada sede |
| `modelos.json` | Catálogo de modelos con slug, generación y tipo de pantalla |
| `reparaciones.json` | Catálogo de reparaciones con calidades aplicables, tiempos y textos SEO |
| `sedes.json` | Las sedes del Sheets: WhatsApp, teléfono, dirección, horario, mapa, email y si está activa. Hoy solo Granada está activa; Madrid sigue con `Activa = No` y la web la ignora |
| `plantillas.json` | Los mensajes prerellenados de WhatsApp, con sus huecos entre llaves |
| `servicios.json` | Diagnóstico, limpieza por líquido, envío, urgencia |
| `placa-base.json` | Microsoldadura por nivel, grupo de modelos y sede |
| `politicas.json` | `calidades` (meses de garantía y descripción) y `condiciones` (la letra pequeña) |
| `meta.json` | Cuándo se generó y totales, para depurar |

Un registro de `tarifas.json` se ve así:

```json
{
  "id": "iphone-14-pro--pantalla-completa",
  "modelo": "iphone-14-pro",
  "reparacion": "pantalla-completa",
  "tiempo": "30 – 60 min",
  "precios": {
    "madrid":  { "original": 289, "premium": 199, "economica": 149 },
    "granada": { "original": 269, "premium": 189, "economica": 139 }
  },
  "visible":    { "madrid": true, "granada": true },
  "publicable": { "madrid": true, "granada": true },
  "notas": null
}
```

`publicable` es el campo que debe consultar la web. Combina tres condiciones: la reparación está marcada visible en esa sede, tiene al menos un precio en esa sede, y el modelo está activo. Nunca hay que recalcular eso en el componente.

**No hay campo «precio desde».** La hoja `Reparaciones` tiene dos columnas *Desde Madrid* / *Desde Granada*, pero el exportador no las lee: el «precio desde» de cada reparación lo calcula la web como el mínimo de los precios de las tarifas con `publicable[sede] === true`. Así no hay dos versiones del mismo número, y el cálculo consume `publicable` en lugar de reproducir su lógica.

## Los mensajes de WhatsApp

La hoja `Sedes` tiene **dos bloques**: arriba los talleres y debajo las plantillas del mensaje de WhatsApp. El exportador los separa por el rótulo del segundo bloque, no contando filas: al leer la hoja se descartan las filas vacías, así que los índices no coinciden con los números de fila del Sheets.

Las plantillas salen en `plantillas.json`, con la clave sacada del slug de su columna *Contexto*:

```json
{
  "reparacion":             "… {reparacion} … {modelo} … {calidad} … {sede} … {precio} …",
  "reparacion-sin-precio":  "… {reparacion} … {modelo} … {sede} …",
  "otra-marca":             "… {dispositivo} …",
  "vender-iphone":          "… {modelo} … {estado} …"
}
```

Los huecos válidos son `{reparacion}`, `{modelo}`, `{calidad}`, `{sede}`, `{precio}`, `{dispositivo}` y `{estado}`. Cualquier otro es un **error**: una errata en un hueco no se ve al leer la hoja, pero el cliente recibiría el mensaje con `{modelo}` literal dentro.

Hay dos plantillas para reparación a propósito. La normal dice que el cliente ha visto el precio en la web; cuando esa reparación **no** tiene precio publicado, esa frase sería falsa, así que se usa `reparacion-sin-precio`. Por eso el exportador da error si `reparacion-sin-precio` contiene `{precio}`.

## Contrato con el Sheets

El exportador depende de la estructura de la hoja. Si se rompe, falla de forma ruidosa, pero mejor no romperla:

- La cabecera de `Tarifario B2C` está en la **fila 4** y los datos empiezan en la **5**. No se insertan filas por encima.
- No se renombran las hojas ni se reordenan las columnas. **Añadir una columna al final sí es seguro**: el exportador lee por posición, así que insertar en medio desplaza todo y añadir a la derecha no rompe nada. La columna *Email* de la hoja `Sedes` se añadió así.
- No se renombran los rótulos de bloque dentro de una hoja: «Mensaje que se envía por WhatsApp», «Contexto» y «Condiciones generales» son los puntos por los que el exportador parte las hojas de dos bloques.
- Los modelos y las reparaciones se renombran en sus hojas de catálogo, no en la rejilla.
- Las calidades de la hoja `Políticas` tampoco se renombran: de su nombre sale la clave que las une con el tarifario.
- **El slug es la URL.** Cambiar un slug cambia la dirección de la página: solo se toca si se monta la redirección de la antigua.

## Las dos vías de contacto

El tarifario muestra el precio exacto, pero cada reparación lleva además un botón de WhatsApp para consultar dudas o casos que no encajan. Las dos opciones se ven a la vez: el precio no esconde el WhatsApp y el WhatsApp no sustituye al precio.

El enlace se construye con el número de la sede que salga de `sedes.json` y una plantilla de mensaje que está en la propia hoja `Sedes`, con el modelo, la reparación, la calidad y la sede ya rellenados. El cliente no tiene que explicar de nuevo lo que ya había seleccionado.

Lo que no sea un iPhone no aparece en el tarifario y va directo a WhatsApp.
