---
name: outlier-edicion-11-musica-y-sfx
description: Paso 11 de la edición: musicalizar y poner efectos de sonido. Tema por clima y tramo, voz siempre arriba, un SFX por elemento que entra. Usar cuando haya que musicalizar o sumar SFX.
---

# Musicalizar y SFX

> Paso 11 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: musica-y-sfx` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Música que acompaña el clima sin tapar la voz, y SFX que dan peso a cortes y textos.

## Cómo
1. Elegí el clima por tramo según el mapa (las carpetas de `recursos/musica` están por clima).
2. **Licencias:** tema con licencia → lo elegís. Tema sin licencia → solo lo proponés; Ger decide pieza por pieza y
   queda anotado en la entrega (`licencia: "sin licencia, elegido por Ger"`).
3. Volumen: música entre -24 y -18 dB debajo de la voz (`volumenDb`); que baje en las frases clave si hace falta.
4. Cortes de música en el beat cuando cambia el tramo.
5. SFX: uno por elemento que entra (texto, zoom, transición), de `recursos/sfx`; menos es más.

## En el plan
`musica[]` (tema, link, licencia, archivo, desde, hasta, volumenDb), `sfx[]` (descripcion, enLinea, archivo).
