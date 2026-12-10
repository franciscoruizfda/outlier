---
name: outlier-edicion-09-textos-y-motion
description: Paso 9 de la edición: patrones de texto y motion graphics. Ganchos, palabras clave, call outs y títulos con MOGRTs del inventario o motion a medida en HyperFrames con fondo transparente. Usar cuando haya que armar textos en pantalla o animaciones.
---

# Patrones de texto y motion

> Paso 9 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: textos-y-motion` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Textos que refuerzan lo que se dice, en el momento justo, con movimiento profesional.

## Cómo
1. Por cada texto o pantalla del mapa de escenas, elegí el camino como lo hace Ger:
   - **Premiere (la gran mayoría):** pantallas, textos y gráficos que Ger arma en Premiere con sus MOGRTs, presets
     y la forma que enseña en sus tutoriales. Van en `textos[]` con `mogrt` y, si hace falta, una marca que explique
     cómo armarla. Es la opción por defecto.
   - **After Effects (solo animación compleja):** cámara 3D, profundidad, tracking o algo que en Premiere no se
     puede. No lo armás vos: dejalo como marca en Premiere con la descripción para que Ger lo haga en After, y
     anotalo en `notas`.
   - **HyperFrames (motion a medida que hace el agente):** cuando no hay MOGRT que sirva y no hace falta After
     (dato animado, gráfico, gancho especial). Sale con fondo transparente y Ger lo puede retocar.
1b. **Kit del cliente:** buscá `lecciones/clientes/<cliente>/kit-de-textos.md`. Si existe, usá esos MOGRTs,
   tipografías, colores y animaciones: el estilo tiene que ser el mismo en todas sus piezas. Si es la primera
   pieza del cliente, al terminar proponé ese archivo (estado `propuesta`) con lo que usaste, para que Ger lo
   apruebe y quede como base (fuente: Diego Hernández, "editar 10x más rápido").
2. Cada texto entra **con su palabra** (±0,1 s, usá los tiempos de la transcripción) y sale antes de tapar lo
   siguiente.
3. Estilos simples en el plan (`textos[]` con `estilo`: gancho, enfasis, cta, titulo, dato) y `mogrt` con el nombre
   exacto del inventario.
4. Motion a medida:
   - Usá la skill de HyperFrames (y `motion-designer` para curvas y tiempos, si está instalada) para crear la composición en
     `D:\Outlier\HyperFrames\<trabajo>-<id>`, 1080x1920, 30 fps, **html y body con `background: transparent`**.
   - Lo grande entra lento y lo chico rápido; nada de fundidos genéricos; nada quieto más de 2 s.
   - `render_motion` → MOV ProRes 4444 (Premiere) y WebM con alfa (borrador). Analizá el MOV con
     `analizar_material` (`transcribir: false`) y cargalo en `motion[]` del plan.
4b. **Peso visual:** una sola cosa domina el cuadro. Si los ojos están arriba, el texto va abajo para
   equilibrar (no al centro); usá los tercios y dejá aire en los bordes, siempre dentro de la zona útil (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
5. Nada tapa la cara en el momento clave ni el CTA, y todo texto va dentro de la zona segura del `destino`
   (motion de HyperFrames incluido: diseñalo dentro de la zona útil).

## En el plan
`textos[]`, `motion[]` (id, descripcion, composicion, archivoMov, archivoWebm, enLinea, duracion).
