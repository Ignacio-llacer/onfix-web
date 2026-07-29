# Prompt inicial para Claude Code

Copia el bloque de abajo y pégalo tal cual en Claude Code, en la carpeta vacía donde vas a montar el proyecto (con los archivos del starter ya dentro).

No le pidas «hazme la web de OnFix» a secas: en un proyecto con estas dependencias entre datos y páginas, un prompt vago acaba en código que hay que tirar.

---

```
Vas a construir la web de OnFix desde cero. Antes de escribir nada:

1. Lee CLAUDE.md completo. Es el contexto del proyecto y manda sobre cualquier
   suposición tuya.
2. Lee README-datos.md, docs/SITEMAP.md y docs/SEO-REPARACIONES.md.
3. Lee scripts/export-tarifario.mjs para entender la forma exacta del JSON que
   vas a consumir. No adivines los nombres de los campos: están ahí.

Luego, PARA y haz esto antes de cualquier commit:

4. Comprueba la identidad de git con `git config user.email`. Este repositorio
   va en una cuenta personal, NO en la de mi empresa. Si el correo que sale es
   corporativo, detente y dímelo: no hagas ningún commit hasta que lo arregle.

Cuando eso esté verificado, propón un plan y espera mi visto bueno antes de
empezar. En el plan quiero ver el orden de construcción y qué decisiones de
diseño vas a tomar. No empieces a generar archivos hasta que lo apruebe.

El orden que quiero seguir es este, y no pases de fase sin que yo lo vea
funcionando:

FASE 1 — Esqueleto
- Next.js con App Router y TypeScript en este directorio.
- Añade a package.json el script "tarifario": "node scripts/export-tarifario.mjs"
  e instala xlsx como devDependency.
- Layout base, cabecera con la navegación del sitemap (con Blog en el menú
  principal), footer con las legales.
- title.template '%s | OnFix' en el layout raíz.
- Sin contenido real todavía: quiero ver que navega.

FASE 2 — El tarifario, que es la pieza difícil
- Necesitaré generar los JSON antes: dime cuándo y te paso el xlsx con unos
  pocos precios reales para desarrollar. No te inventes precios de ejemplo.
- /reparar: listado de las 15 reparaciones con su "precio desde".
- Selector de sede (Madrid / Granada) que cambia todos los precios de la página.
  Decide tú cómo persistirlo entre páginas y explícame por qué.
- /reparar/[reparacion]: página por reparación, generada estáticamente desde
  reparaciones.json, con los textos SEO de ese JSON en el metadata.
- Selector de modelo que muestra el precio exacto de las calidades que apliquen
  a esa reparación, para la sede elegida.
- Junto al precio, botón de WhatsApp con el mensaje ya rellenado (modelo,
  reparación, calidad, sede) usando la plantilla de sedes.json.
- Usa el campo `publicable` tal como viene. No recalcules esa lógica.

FASE 3 — El resto de páginas
- /vender-tu-iphone: selector de modelo y estado que termina en WhatsApp. Sin
  precio automático: la tasación se cierra por WhatsApp.
- /contacto con las dos sedes.
- /sobre-nosotros y la home con la estructura montada y marcadores
  [PENDIENTE: ...] donde falten datos reales. No rellenes con texto inventado
  ni con cifras que no te haya dado.
- /blog y /blog/[slug] leyendo artículos en markdown de una carpeta content/.

Cómo quiero que trabajes:

- Diseño: limpio, mucho aire, tipografía legible. El fallo de la web actual es
  que parece una plantilla; el objetivo es que no lo parezca. Propón una
  dirección visual concreta antes de maquetar, no me des un tema genérico.
- Móvil primero. La mayoría de la gente busca "reparar iPhone" desde el móvil.
- Rendimiento: componentes de servidor por defecto, cliente solo donde haya
  interacción real. Nada de librerías pesadas para cosas que resuelve el CSS.
- Accesibilidad: contraste, foco visible, navegable con teclado, etiquetas en
  los selectores.
- Pregúntame cuando una decisión afecte al negocio (qué se muestra, cómo se
  llama algo, qué pasa si falta un precio). Decide tú sola cuando sea técnica.
- Cuando termines una fase, dime qué has hecho, qué has decidido y qué te ha
  quedado dudoso. Y anota las decisiones en docs/JOURNAL.md.

Empieza por los pasos 1 a 4 y luego dame el plan.
```

---

## Después del primer arranque

**Antes del primer commit**, comprueba tú mismo que la identidad es la correcta:

```bash
git config user.email "llacerignacio5@gmail.com"
git config user.name "tu nombre"
git config user.email          # verifica
```

Y después del primer commit:

```bash
git log --format='%an <%ae>'
```

Si ahí aparece un correo corporativo, arréglalo antes de que el repo sea público. Después de subirlo con el historial ya escrito, quitarlo obliga a reescribir el historial y forzar el push.

Revisa también el icono de cuentas de VS Code, abajo a la izquierda: si hay una sesión de GitHub del trabajo iniciada, ciérrala o usa un perfil de VS Code aparte para este proyecto.

## El lunes, al cambiar de cuenta

En Claude Code:

```
/logout
/login      → entra con la cuenta personal
/status     → confirma cuál está activa
```

No pierdes contexto: está todo en `CLAUDE.md` y en `docs/`, dentro del repo. Al arrancar la primera sesión con la cuenta nueva, basta con:

```
Lee CLAUDE.md y docs/JOURNAL.md y dime en qué punto está el proyecto.
```
