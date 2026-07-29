# Cómo se escribe un artículo

Un artículo es **un archivo `.md` en esta carpeta**. No hay CMS ni panel: se
crea el archivo, se hace commit y se despliega. Su historial es el historial de
git.

Los archivos que empiezan por `_`, como este, se ignoran siempre.

## El nombre del archivo es la URL

`bateria-que-se-agota.md` → `/blog/bateria-que-se-agota`

En minúsculas, sin acentos, separado por guiones. **Cambiar el nombre cambia la
dirección**, así que si un artículo ya está publicado y hay que renombrarlo, toca
montar la redirección de la antigua en `next.config.ts`.

## El frontmatter

Va arriba, entre dos líneas de `---`:

```markdown
---
titulo: Por qué tu iPhone se apaga con el frío
fecha: 2026-08-04
resumen: Una batería gastada no avisa bajando poco a poco, avisa apagándose de golpe. Qué está pasando y cuándo toca cambiarla.
reparacion: bateria
sede: granada
borrador: true
---

Aquí empieza el artículo.
```

| Campo | Obligatorio | Para qué |
|---|---|---|
| `titulo` | **sí** | El `<h1>` y el título de la pestaña. **No lleva «\| OnFix»**: lo añade la web |
| `fecha` | sí | `AAAA-MM-DD`. Ordena el listado y va al sitemap |
| `resumen` | recomendable | La `meta description` y la entradilla. Dos líneas |
| `reparacion` | no | Slug de una reparación. Añade al final un bloque con enlace a su precio |
| `sede` | no | `madrid` o `granada`, para los artículos de intención local |
| `borrador` | no | `true` = se ve con `npm run dev` pero **no se publica** |

Sin `titulo` el archivo se salta entero: es mejor eso que publicar una página con
el encabezado vacío.

## Qué se puede usar en el cuerpo

Markdown normal: `##` para los apartados, `**negrita**`, listas, enlaces,
`> citas` y `código`. No hace falta nada más y no hay componentes especiales.

Los enlaces internos van en relativo: `[el tarifario](/reparar)`.

## Lo que no se hace

- **No se escriben precios a mano.** Salen del tarifario. Si un artículo necesita
  un precio, enlaza a la reparación con el campo `reparacion`.
- **No se inventan datos de credibilidad**: años, número de reparaciones,
  valoraciones. Si hace falta uno y no lo tienes, escribe `[PENDIENTE: qué falta]`
  y se ve a la legua.
