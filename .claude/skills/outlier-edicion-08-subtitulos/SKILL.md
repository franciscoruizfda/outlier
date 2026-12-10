---
name: outlier-edicion-08-subtitulos
description: Paso 8 de la edición: subtitular. Subtítulos por palabra, en bloques cortos, con palabras clave resaltadas y en zona segura. Usar cuando haya que poner o corregir subtítulos.
---

# Subtitular

> Paso 8 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: subtitulos` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Subtítulos legibles en el celular, que se entienden sin sonido y caen justo con la voz.

## Cómo
1. Los genera el puente desde la transcripción: revisá antes que la transcripción no tenga errores en nombres,
   marcas o números (si hay, avisá a Ger o corregilo en las notas para Premiere).
1b. Corregí la transcripción como Ger: ortografía, sin comas ni puntos. Es la base de los patrones de texto.
1c. **Patrones de texto (estéticos):** patrón de 2 (palabra clave + subpalabra arriba o abajo), de 3 (palabra clave
   en el medio y subpalabras arriba y abajo) y de 4 (como el de 3 con otra palabra importante abajo). La palabra
   clave siempre va en el medio y destacada. Los efectos (glow, ruido) y la animación de subtítulos van al final,
   con todo montado (fuente: Ger, proceso de edición, `proceso-de-ger.md`).
1d. **Configuración de Ger en Premiere** (Transcribir y crear subtítulos): diseño **una sola línea**, longitud
   máxima **20 caracteres**, duración mínima **2,5 s**, espacio entre subtítulos **0 cuadros**. Es la base para que
   los patrones de 2, 3 y 4 salgan bien. En el plan: `maxCaracteres: 20`, `duracionMinima: 2.5` (vienen por
   defecto) y anotalo en `notas` para Premiere.
2. `palabrasPorBloque`: 2 o 3 en venta, 3 o 4 en storytelling.
3. `resaltar`: solo las palabras que cargan el mensaje (beneficio, número, dolor, nombre del producto); 1 por
   frase como máximo.
4. Zona segura según `destino` del plan (`organico` o `anuncio`; preguntá si no está claro): orgánico: 310 arriba, 490 abajo, 50 izquierda, 140 derecha; anuncio: 310, 680, 120, 200 (px sobre 1080x1920). El borrador ya
   ubica subtítulos y textos adentro; en Premiere usá la guía PNG de `recursos/zonas-seguras` en la pista de arriba.
5. Estilo: si Ger tiene preset o MOGRT de subtítulos en el inventario (Captions, KH Text Pack, Presets_S), anotá cuál
   usar en Premiere.

## En el plan
`subtitulos` (activar, palabrasPorBloque, resaltar, mayusculas). En Premiere se importa `subtitulos.srt`.
