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
0. **Narrativa sonora (Ger la arma antes de la música cuando el video tiene muchos cambios de tono o ritmo):** el sonido no acompaña la imagen, construye la emoción. La misma frase con música épica
   en crescendo suena a inspiración; casi en silencio, a verdad dura; con música melancólica, a despedida. Decidí
   primero qué tiene que sentir el público en cada tramo y elegí el sonido para eso; la imagen se acomoda después
   (fuente: Diego Hernández, "3 reglas del cine").
   **Estructura sonora antes de los SFX:** planificá dónde empieza y dónde para la música, dónde cambia de tema,
   dónde va una EQ distinta (el efecto "bajo el agua") y dónde va un silencio que después explota. Recién después
   sumá los SFX (fuente: Diego Hernández, "Ojalá me hubieran enseñado a editar así antes").
   **Cómo la arma Ger en Premiere:** un color de etiqueta por tramo según lo que pasa y el tono (por ejemplo,
   marrón para el problema y tono melancólico, verde para la solución y tono enérgico) y **una canción por mood**,
   elegida por BPM y frecuencias. El cambio de tema va **en el riser de la canción**, marcado con M, a −3 dB y con
   fundido. Puede haber hasta 7 cambios de mood en un reel. En el plan: `estructura[]` con un tramo por mood,
   `musica[]` con un tema por tramo y el cambio en el riser, y los colores en `notas` (fuente: tutorial de Ger
   "Narrativa sonora", ejemplo del reel de Pablo).
1. **La música va antes que el B-roll y los textos:** se elige sobre el corte, escuchando sin mirar (fuente: Diego Hernández, `formacion/referentes-diego-hernandez-edicion.md`).
   Descartá por tipo (rítmica o ambiental), después estética y mood, según el concepto de la marca. Para explicar,
   60 a 80 BPM. Las carpetas de `recursos/musica` están por clima.
   - **Tipo:** rítmica (beat marcado: intros con energía, montajes) o ambiental (sin pulso claro: deja lugar a
     la voz, momentos emotivos o reflexivos).
   - **Estética** acorde a la marca: tecnológica (sintes, electrónica), orgánica (piano, cuerdas, percusión real),
     misterio (pads oscuros y graves).
   - **Mood:** tonalidad (mayor luminosa, menor tensa o introspectiva), tempo (rápido urgencia, lento calma) y
     frecuencias dominantes: graves dan peso y tensión; **medios es donde vive la voz y compiten con ella**;
     agudos dan brillo y en exceso cansan. Para acompañar una explicación: liviana, sin medios fuertes, 60 a 80 BPM.
     Para tensión: ambiental cargada de graves.
   - **Medilo, no adivines:** `analizar_musica` con `carpeta` en la biblioteca de música (o en la carpeta del
     clima) y los filtros del tramo (`tipo`, `modo`, `bpmMin`/`bpmMax`, `choqueMaximo: "medio"` si hay voz encima).
     Devuelve los temas de menos a más choque con la voz (`percentilMedios` compara dentro de la biblioteca).
     De esa lista elegí 2 o 3 por estética y escuchá el tramo; si te gusta uno con choque alto, anotá en `notas`
     el EQ de medios para Premiere. La tonalidad sirve solo con `confianza` de 0,6 o más.
   - **Drops:** `momentos` dice en qué segundo del tema sube fuerte la energía. Recortá la música para que ese
     segundo caiga justo donde arranca la solución en el video.
   - Música por tramo: el cambio o el drop cae justo cuando arranca la solución.
1b. **Formatos naturales sin música:** entrevista en la calle, selfie o charla a cámara ("yapping") pueden ir sin
   música cuando Ger, Fran o el cliente lo piden o la pieza lo requiere; el sonido es la voz y el ambiente real (fuente: Víctor Heras, mentoría con su editor Iván; OK de Ger y Fran).
2. **Licencias:** tema con licencia → lo elegís. Tema sin licencia → solo lo proponés; Ger decide pieza por pieza y
   queda anotado en la entrega (`licencia: "sin licencia, elegido por Ger"`).
3. Niveles de referencia: voz -6 a -12 dB, música -18 a -25 dB (`volumenDb`), ambientes -20 a -30 dB, SFX -10 a
   -20 dB; si la voz se calla, la música puede subir. En vertical suele alcanzar una pista con su subida en la solución. Anotá en `notas`
   que en Premiere la música lleve EQ bajando los medios para que no pise la voz.
4. Cortes de música en el beat cuando cambia el tramo.
5. SFX solo con función: riser anticipa, impacto da tensión, whoosh da movimiento o paso del tiempo, bass drop
   pausa o baja el ritmo, el sonido de lo que se ve da inmersión. El diseño sonoro también da ritmo: pone acentos
   donde la música no los tiene. Uno por elemento que entra (texto, zoom, transición), de `recursos/sfx`; menos es más. En los movimientos
   importantes, en capas: grave + medio + agudo.
6. **Silencio:** cortar la música rompe la monotonía y devuelve la atención; usalo para resaltar una frase o
   anticipar una explosión (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
6c. **Sonido que anticipa (J):** el ambiente o el SFX de la escena siguiente entra 0,3 a 0,5 s antes de su
   imagen, y el de la escena anterior puede quedar un momento (L) (fuente: Mr Edit, @mredit510, reel "corte en J y en L"; Ger lo pidió).
7. **Cambio de tema:** riser y whoosh debajo del paso de un bloque a otro (fuente: Diego Hernández, "Cómo editar un video de YouTube + Storytelling").
8. **Espacio y atención** (fuente: Diego Hernández, "Cómo editar tus videos como película"):
   - Reverb o EQ en la voz para simular el lugar (sala hueca, detrás de una pared); paneo para ubicar los sonidos
     en la escena; los ambientes construyen dónde estamos aunque nadie los registre.
   - Atención selectiva natural: si se habla del entorno, sonidos de afuera; si se habla de algo interno (miedo,
     motivación), respiración y latidos. Los sonidos que todos reconocen (una notificación) funcionan, pero poco.
   - Frecuencias y emoción: graves (20-500 Hz) dan tensión y alerta, medios relajan, agudos resaltan detalles y
     animaciones. Un grave de unos 60 Hz en los huecos sostiene la alerta.
   - Memoria colectiva: sonidos que casi todos asocian a una emoción o un recuerdo, para momentos fuertes.
9. Un ambiente de fondo bajo (room tone o textura) ayuda a tapar los cortes de la voz.

## En el plan
`musica[]` (tema, link, licencia, archivo, desde, hasta, volumenDb), `sfx[]` (descripcion, enLinea, archivo).
