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
   intencional. Los zooms de las frases van aparte, en `zooms[]`, con las reglas de Ger de más abajo. **Nada de zoom de golpe en las frases clave**: Ger lo descartó en la primera prueba.
5. Dejá aire para los subtítulos y textos: la cara no puede quedar tapada por ellos.

- **Tomas espejadas:** si los logos o textos de la toma salen al revés, poné `espejar: true` en el segmento. El borrador la voltea y en el XML el clip queda nombrado "(VOLTEAR)" con un marcador, para aplicar Volteo horizontal en Premiere.

- **Zooms en el borrador:** `zooms[]` ahora se ve en el MP4: `tipo: "corte"` entra de golpe y `tipo: "suave"` crece de a poco durante su duración (zoom lento). **Ger no usa zooms de golpe: siempre `suave`** ("nunca de golpe"). No hace falta partir segmentos. En el XML siguen como marcadores; el `zoom` del reencuadre sí viaja como escala del clip.
- **Un zoom, un solo lugar:** el `zoom` del reencuadre y un `zooms[]` encima del mismo segmento se multiplican en el borrador (1,2 × 1,2 = 1,44). El zoom fijo de un segmento va en `reencuadre.zoom`; el que entra en una frase va en `zooms[]` sobre un segmento con reencuadre en 1. `revisar_plan` avisa si se pisan (desde 1,1 de reencuadre; un encuadre fijo de 1,06 no cuenta).
- **Zooms de Ger (regla, de su corrección de Pablo R1; el detalle está en la memoria, `formacion/ger/10-zooms.md`, y hay que leerlo antes de poner zooms):** todos con Transformar en capa de ajuste, centrados, con desenfoque de movimiento (obturación 360). Usa cuatro formas, todas `tipo: "suave"`:
  - **A, zoom out corto:** `desde: 1.2, escala: 1`, `curva: "suavizado"`, `rampa: 0.5`. Abre una frase o una toma.
  - **B, zoom in corto:** `desde: 1, escala: 1.1`, `curva: "suavizado"`, `rampa: 0.5`, y se queda en 110 hasta el final de la toma.
  - **C, zoom in lento:** `desde: 1, escala: 1.2`, `curva: "suavizado"`, `rampa` 4,7 a 6,1 s. La toma lo corta antes de llegar.
  - **D, zoom out lento:** `desde: 1.2, escala: 1`, `curva: "suavizado"`, `rampa: 4.713`, sobre B-roll y capturas.
  - **Un zoom out pegado a un zoom in arranca en la escala donde terminó el anterior** (por ejemplo 112,2 o 109,3), no en 120: si no, pega un salto.
  - El zoom termina en el corte de la toma, nunca un cuadro después.
  - **Suavizado (regla fija de Ger, 22/12):** todo zoom va con dos keyframes, el primero con Suavizar salida y el último con Suavizar entrada y el bracito arrastrado a la izquierda (detalle en el paso 9, "Movimiento suave"). Nada de `lineal`, aunque C y D lo usaran antes en Pablo R1.
- **Cómo se escribe:** `curva`: `suavizado` (keyframes con suavizado, 3u² − 2u³; es la de siempre), `lineal`, `smooth` (preset Zoom centro smooth, 100 → 130 en 1,17 s) o `camara` (Camera Zoom In, 100 → 115 en 2,87 s). `desde` y `escala` son la escala inicial y final, `rampa` los segundos que tarda y después queda quieto hasta el final de `duracion`. `hacia: "derecha" | "izquierda"` corre la imagen como Zoom derecha / izquierda smooth. El zoom agarra la cámara y el B-roll, como la capa de ajuste, y no mueve textos ni motion. En el XML queda un marcador con los valores para rehacerlo en Premiere. `rampa` puede ser más larga que `duracion` (zoom lento que la toma corta antes de llegar). El borrador hace el desenfoque de movimiento (`desenfoqueDeZoom`, activado por defecto; tarda varias veces más, se puede apagar para una prueba rápida).

## En el plan
`segmentos[].reencuadre`, `zooms[]`.

## Zoom out suaves (corrección de Ger, Pablo R1 v12)

Los zoom out no van en 0,5 s. Van con `curva: "alejar"`: 120 a 100 en 1,17 s, arrancan despacio y frenan de a poco (medido en cuatro referencias de Ger, que van de 0,3 a 1,8 s). Si enseguida viene un corte, `rampa: 0.75` para que el zoom termine antes del corte. Los zoom in siguen con `suavizado` en 0,5 s.

## Curva de los zooms en Premiere (corrección de Ger, 13/12)

En cada zoom, el primer keyframe va en **suavizar salida** y el último en **suavizar entrada**, con la manija del último corrida de derecha a izquierda (más influencia de llegada) para que frene largo y suave, sin cambiar los valores de inicio y fin. Si queda brusco, se alarga la distancia entre keyframes. Lo mismo vale para las animaciones de íconos y fichas. La última clave llega a velocidad 0 con el bracito al 100 % (Ger, VH 24, 23-12). En Pablo R1 había quedado con influencia 0,5 en zooms y 0,7 en fichas, y no alcanza. "Escala uniforme" siempre tildada.

## Zooms encadenados, sin saltos (corrección de Ger, 13/12)

Ger vio saltos entre zooms en Pablo R1: eran 11 zooms armados cada uno con su propia escala inicial, y en el corte la imagen pasaba de golpe (por ejemplo de 104 a 111). Regla: con la persona en cámara, **cada zoom arranca en la escala donde terminó el anterior**, con la curva de sus presets ("Zoom In Ger smooth", "Zoom out Ger smooth"), aunque haya que cambiar inicio, final o duración. La escala solo se reinicia cuando un B-roll o una pantalla tapa a la persona. Control antes de entregar: listar la escala al final de cada zoom y al inicio del siguiente y confirmar que no hay diferencias en ningún corte.

## Rango de los zooms sobre la persona (corrección de Ger, 13/12)

Con la persona en cámara: **zoom in de 100 a 130 y zoom out de 130 a 100**, con sus presets smooth y encadenados. El centro del zoom va en la cara, para que a 130 no se corte la cabeza. Si quedan dos zoom in (o dos zoom out) seguidos sin pantalla ni B-roll en el medio, se unen en uno solo y largo.
