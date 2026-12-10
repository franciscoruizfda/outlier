---
name: outlier-edicion-05-audio
description: Paso 5 de la edición: arreglar el audio. Limpiar ruido, graves y picos de la voz y dejar la sonoridad en -14 LUFS. Usar cuando haya que arreglar o revisar el audio de un video.
---

# Arreglar audio

> Paso 5 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: audio` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Voz clara, pareja y adelante.

## Cómo
1. Mirá en el análisis la sonoridad (LUFS) y escuchá los tramos con ruido o picos (silencios con ruido de fondo,
   golpes, viento).
2. Ajustá `audio` en el plan:
   - `pasaAltosHz`: 80 para voz masculina, 100 a 120 si hay rumble; 0 si la voz es muy grave y limpia.
   - `reduccionRuidoDb`: 0 si está limpio, 8 a 15 con ruido leve, hasta 25 con ruido fuerte (más genera voz robótica).
   - `compresor`: true salvo que la voz ya venga muy comprimida.
3. El borrador sale en -14 LUFS (redes). En Premiere se afina con los presets de Ger (Essential Sound o los de su
   inventario).
2b. **Cadena de voz de Ger en Premiere:** mastering, quitar reverberación y EQ paramétrica, con sus presets (sirven
   para casi cualquier micrófono). Anotá en `notas` que se apliquen en ese orden (fuente: Ger, proceso de edición, `proceso-de-ger.md`).
3b. **Jerarquía sonora:** voz, después música, después ambientes y SFX. Nada le pasa por encima a la voz (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
4. Si la voz está tapada por música de fondo en el bruto, Ultimate Vocal Remover puede aislarla (ver inventario):
   decile a Ger, no lo corras solo.

## En el plan
`audio` (pasaAltosHz, reduccionRuidoDb, compresor) y en `notas` lo que hay que afinar en Premiere.
