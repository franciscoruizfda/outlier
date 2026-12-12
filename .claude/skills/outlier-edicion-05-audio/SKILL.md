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
   - `pasaAltosHz`: 55 como el preset de Ger; 80 a 120 si hay rumble; 0 si la voz es muy grave y limpia.
   - `reduccionRuidoDb`: 0 si está limpio, 8 a 15 con ruido leve, hasta 25 con ruido fuerte (más genera voz robótica).
   - `compresor`: true salvo que la voz ya venga muy comprimida.
3. El borrador sale en -14 LUFS (redes). En Premiere se afina con los presets de Ger (Essential Sound o los de su
   inventario).
2b. **Cadena de voz de Ger en Premiere: preset "Mejora Audio"** (sirve para casi cualquier micrófono), tres efectos
   en este orden:
   - **Ecualizador paramétrico:** preset Limitador, banda L en 120 Hz con +9 dB, pasa altos (HP) en 55 Hz a 24 dB/oct.
   - **Cancelar reverberación:** "Reducción de reverberación ligera".
   - **Mastering:** sin "Habilitar picos" ni "Activar estante superior"; Amplificador en Tubo, de 80 a 20.
   El preset está en `recursos/presets/audio` de la memoria. **Valen los valores del tutorial**: si al aplicarlo
   Premiere no guardó bien el EQ (pasa a veces, es una falla de Premiere), ajustalo a mano a esos valores (pasa
   altos prendido en 55 Hz a 24 dB/oct, banda L en 120 Hz con +9 dB, sin nada más). Si aparecen los efectos
   repetidos, quedate con uno de cada uno: Mastering, Cancelar reverberación y EQ.
   Después, **ganancia con G (+2 a +4 dB) hasta que los picos de la voz queden entre −6 y −3 dB**, y se copian los
   efectos a los demás clips (Ctrl+C / Ctrl+V). Reducción de ruido solo si hace falta. Adobe Podcast solo si el
   cliente lo acepta (hay clientes que no). Anotá en `notas` que se aplique el preset y la ganancia (fuente:
   tutorial de Ger "Mejora de audio"). En el borrador, `pasaAltosHz` ya viene en 55 como el de Ger.
2c. **Dos medidas, no una:** picos de voz entre −6 y −3 dB por clip (la de Ger, para la voz) y la mezcla final en
   −14 LUFS para redes. Si la voz cumple la de Ger y la mezcla queda baja, se sube el master, no la voz sola.
3b. **Jerarquía sonora:** voz, después música, después ambientes y SFX. Nada le pasa por encima a la voz (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
4. Si la voz está tapada por música de fondo en el bruto, Ultimate Vocal Remover puede aislarla (ver inventario):
   decile a Ger, no lo corras solo.

## En el plan
`audio` (pasaAltosHz, reduccionRuidoDb, compresor) y en `notas` lo que hay que afinar en Premiere.
