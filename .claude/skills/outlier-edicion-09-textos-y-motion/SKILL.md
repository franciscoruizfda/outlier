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
1. Por cada texto del mapa de escenas decidí: **MOGRT** del inventario (rápido, se edita en Premiere) o **motion a
   medida** en HyperFrames (gancho especial, gráfico, dato animado, algo que no existe en los packs).
2. Cada texto entra **con su palabra** (±0,1 s, usá los tiempos de la transcripción) y sale antes de tapar lo
   siguiente.
3. Estilos simples en el plan (`textos[]` con `estilo`: gancho, enfasis, cta, titulo, dato) y `mogrt` con el nombre
   exacto del inventario.
4. Motion a medida:
   - Usá la skill de HyperFrames (y `motion-designer` para curvas y tiempos) para crear la composición en
     `D:\Outlier\HyperFrames\<trabajo>-<id>`, 1080x1920, 30 fps, **html y body con `background: transparent`**.
   - Lo grande entra lento y lo chico rápido; nada de fundidos genéricos; nada quieto más de 2 s.
   - `render_motion` → MOV ProRes 4444 (Premiere) y WebM con alfa (borrador). Analizá el MOV con
     `analizar_material` (`transcribir: false`) y cargalo en `motion[]` del plan.
5. Nada tapa la cara en el momento clave ni el CTA.

## En el plan
`textos[]`, `motion[]` (id, descripcion, composicion, archivoMov, archivoWebm, enLinea, duracion).
