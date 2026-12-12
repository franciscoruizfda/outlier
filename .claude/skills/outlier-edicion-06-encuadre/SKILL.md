---
name: outlier-edicion-06-encuadre
description: Paso 6 de la edición: centrar a la persona. Reencuadre 9:16 siguiendo a quien habla, con variación de zoom entre cortes. Usar cuando haya que reencuadrar o centrar a la persona.
---

# Centrar a la persona

> Paso 6 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: encuadre` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
La persona bien ubicada en el 9:16 en todo momento, sin cortes que salten.

## Cómo
0. **Como Ger: el encuadre va antes de recortar.** Crudo 4K a escala 50 (el XML ya lo trae), se ajusta el primero
   y se copia Movimiento a todos los clips. **Alineá por el cuerpo, no por la cara**, y no persigas el centrado
   perfecto en cada clip (fuente: tutorial de Ger "Premiere: secuencia, bins y encuadre").
1. Por cada segmento, `ver_fotogramas` al inicio, medio y final: ubicá el centro de la cara.
2. `reencuadre.centroX` = posición horizontal de la cara (0 a 1); `centroY` para que los ojos queden en el tercio
   superior (suele ser 0,4 a 0,45).
3. Si la persona se mueve mucho dentro del segmento, partilo en dos con otro centro.
4. Variá el `zoom` entre segmentos seguidos de la misma toma (por ejemplo 1 y 1,15) para que el corte se sienta
   intencional. En frases clave, zoom de golpe (`zooms[]` tipo "corte") de 1,15 a 1,25.
5. Dejá aire para los subtítulos y textos: la cara no puede quedar tapada por ellos.

- **Tomas espejadas:** si los logos o textos de la toma salen al revés, poné `espejar: true` en el segmento. El borrador la voltea y en el XML el clip queda nombrado "(VOLTEAR)" con un marcador, para aplicar Volteo horizontal en Premiere.

- **Zooms en el borrador:** `zooms[]` ahora se ve en el MP4: `tipo: "corte"` entra de golpe y `tipo: "suave"` crece de a poco durante su duración (zoom lento). No hace falta partir segmentos. En el XML siguen como marcadores; el `zoom` del reencuadre sí viaja como escala del clip.
- **Un zoom, un solo lugar:** el `zoom` del reencuadre y un `zooms[]` encima del mismo segmento se multiplican en el borrador (1,2 × 1,2 = 1,44). El zoom fijo de un segmento va en `reencuadre.zoom`; el que entra en una frase va en `zooms[]` sobre un segmento con reencuadre en 1. `revisar_plan` avisa si se pisan.
- **Zoom suave con las curvas de Ger:** `tipo: "suave"` usa la curva de sus presets de Transformar, no una rampa pareja. `curva`: `smooth` (Zoom centro smooth, 100 → 130 en 1,17 s, arranca fuerte y frena largo), `camara` (Camera Zoom In, 100 → 115 en 2,87 s) o `lineal` (SLOW ZOOM IN, 100 → 107 en 4,07 s). `desde` y `escala` son la escala inicial y final, `rampa` los segundos de subida (si falta, los del preset) y después queda quieto hasta el final de `duracion`. `hacia: "derecha" | "izquierda"` corre la imagen como Zoom derecha / izquierda smooth. En el XML queda un marcador con el nombre del preset para aplicarlo en Premiere. Cuál usar y cuándo lo define Ger: hasta que lo diga, no inventar.

## En el plan
`segmentos[].reencuadre`, `zooms[]`.
