---
name: outlier-edicion-02-material
description: Paso 2 de la edición: analizar los brutos y elegir las mejores tomas y frases. Usar al empezar una edición o cuando Ger pida revisar el material.
---

# Material y selección de tomas

> Paso 2 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: material` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Saber qué hay en el material y quedarse con lo mejor antes de cortar.

## Cómo
0. **Primero entender (como Ger):** antes de editar, mirá los crudos y decidí tres cosas: cómo está el audio, si el
   color necesita corrección (si no, no se toca) y si es storytelling o no, con qué objetivo. Recién con eso
   decidido se edita (fuente: tutorial de Ger "Revisión del material", `formacion/ger/01-revision-del-material`).
0b. **Carpetas (las de Ger):** `preparar_proyecto` con el cliente y la cantidad de videos. La raíz cambia según el
   cliente (para las pruebas, Pablo: `00_PABLO`); la plantilla original está en `recursos/plantillas`. Crea `00_CLIENTE` con
   01. MEDIA (01. FOOTAGE, 02. AUDIO con 01. AUDIO DIRECTO y 02. SFX, 03. MÚSICA, 04. GRÁFICOS), 02. PROYECTOS
   (AFTER EFFECTS, PREMIERE PRO) y 03. RENDERS (HORIZONTAL, VERTICAL), con una subcarpeta R1, R2… por video en
   cada una. **Todo recurso que se usa se copia a la suya** con `copiar_a_proyecto` (crudos a footage, SFX,
   música, gráficos, renders) (fuente: tutorial de Ger "Organización de carpetas").
0c. **Premiere (lo de Ger):** secuencia 1080 × 1920, 23,976 fps, 48 kHz, píxeles cuadrados, previsualización
   ProRes 422 LT, espacio de trabajo "VERTICAL COMODO". Bins con etiqueta naranja: AUDIO, BROLL, FOOTAGE, ICONS,
   MUSICA, SFX, TRANSICIONES; cada recurso nuevo va a su bin. Los crudos van al bin FOOTAGE y a la línea de tiempo
   **uno por uno y en orden**: si se seleccionan todos juntos, Premiere invierte el orden. El XML del borrador ya
   sale con esa secuencia y con los crudos 4K a escala 50; los bins se arman en Premiere hasta que tengamos el
   script (anotalo en `notas`) (fuente: tutorial de Ger "Premiere: secuencia, bins y encuadre").
1. `analizar_material` con la voz principal (`transcribir: true`); B-roll, música y SFX con `transcribir: false`.
2. Leé la transcripción contra el guion: marcá qué frases del guion están, cuáles faltan y qué se dijo de más.
3. **Tomas repetidas:** si una frase se dijo varias veces, compará con `ver_fotogramas` (expresión, mirada, foco) y
   la transcripción (trabas, muletillas). Quedate con la mejor y anotá por qué.
4. Revisá problemas: silencios largos, muletillas, ruido, picos o sonoridad muy baja, sujeto que se sale del 9:16,
   cambios de luz.
5. Listá qué B-roll ilustra cada idea.

## Sale
Una lista corta: frases elegidas con su tiempo (fuente, entrada, salida), problemas encontrados y B-roll por idea.
