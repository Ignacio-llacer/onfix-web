# OnFix — Sitemap de la web nueva

> Reconstruido a partir del transcript de la conversación original (el archivo cerrado se perdió al reiniciarse la sesión). **Revisar y confirmar.**
> Última actualización: 25/07/2026

## Principio de partida

Se replica la **estructura** de konexphones.com, no su modelo de negocio: fuera el catálogo de producto y el "compra ahora". Se mantiene todo lo demás — flujo de reparación con tarifario, flujo de compra de dispositivo, prueba social, blog SEO, WhatsApp como canal principal.

## Árbol de navegación

```
/                                   Inicio
├── /reparar                        Reparaciones (tarifario B2C)
│   └── /reparar/[reparacion]       Landing por tipo de reparación   [fase 2]
├── /vender-tu-iphone               Compramos tu iPhone (valoración → WhatsApp)
├── /blog                           Blog  ← EN LA NAV PRINCIPAL (decisión cerrada)
│   └── /blog/[slug]                Artículo
├── /sobre-nosotros                 Sobre nosotros
└── /contacto                       Contacto                        [footer]

Footer (navegación secundaria):
├── /contacto
├── /aviso-legal
├── /privacidad
├── /cookies
└── /terminos-garantia
```

`/reparar/[reparacion]` y `/blog/[slug]` son rutas hijas: no añaden nada al sitemap porque el padre ya existe.

## Qué va en cada página

| Ruta | Contenido | Objetivo |
|---|---|---|
| `/` | Propuesta de valor (reparamos + compramos tu iPhone), confianza (años, garantía, técnicos, taller propio), accesos a los dos flujos, prueba social, CTA WhatsApp | Conversión y clasificación del visitante |
| `/reparar` | Tarifario por modelo + reparación + calidad de repuesto. Diagnóstico gratuito, tiempos estimados, garantía por calidad. Todo lo que no sea iPhone → WhatsApp | Precio transparente sin tener que preguntar |
| `/vender-tu-iphone` | Selector modelo + estado → contacto WhatsApp para cerrar precio. **No** precio automático: la tasación es más granular que un selector | Captar dispositivos |
| `/sobre-nosotros` | Madrid + Granada, taller propio, maquinaria, quiénes somos | Credibilidad |
| `/blog` | Contenido mixto: genérico + intención local (Madrid / Granada) | SEO |
| `/contacto` | WhatsApp como canal principal, mapa, horarios de las dos sedes | Cierre |

## Decisiones cerradas

- **Sin catálogo de producto.** No se venden iPhones ni accesorios (de momento). Esto evita además posicionarse de facto como tienda antes de tiempo — ver riesgo Wallapop en el journal.
- **Blog en la nav principal**, no escondido en el footer.
- **WhatsApp es el canal de contacto principal**, no un formulario de contacto genérico.
- **Modelos cubiertos en el tarifario B2C: desde iPhone X / 11.**

## Pendiente de decidir

- Enfoque editorial del blog: ¿nace con contenido mixto (genérico + local) o solo genérico y lo local se suma después?
- ¿Landings por reparación (`/reparar/[reparacion]`) en el lanzamiento o en fase 2?
- ¿Hay landing B2B para tiendas / mayoristas, o el tarifario B2B se queda como documento comercial fuera de la web?
- Páginas por sede (`/madrid`, `/granada`) para SEO local: ¿sí o se resuelve desde `/contacto` + blog local?
