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
1c. **Base de subtítulos de Ger** (tutorial "Patrones de Texto", `formacion/ger/09-patrones-de-texto`): Crear
   subtítulos con la configuración de 1d → seleccionar todos → **SF Pro Display 60**, a la altura del pecho y a la misma altura que los patrones (ver "Altura de los subtítulos"; nunca abajo) sin tapar la
   cara, **sin la sombra por defecto** → Gráficos y títulos > Actualizar a pie de gráfico → preset **"TR - Drop
   Shadow" aplicado dos veces** (pack Captions, `recursos/mogrt/Captions`). Si el plano es claro o el texto no se
   lee, **degradé `black.png`** (1080 × 1920, `recursos/elementos/DEGRADADO PNG`) en V2 y V3, según cliente y plano.
   Fuentes en `recursos/fuentes` (SF Pro Display y Apple Garamond). En el plan: `subtitulos.fuente` y `tamano`
   (vienen en SF Pro Display 60) y `mayusculas: false`.
1e. **Patrones de texto** (`patrones[]` del plan, uno por frase que lo merezca; reemplazan al subtítulo común en
   su tramo). Partí la frase **en el orden en que se dice**; cada línea es un clip aparte. La palabra clave va en
   el medio y destacada.
   | Patrón | Forma |
   | --- | --- |
   | 2 | sub arriba (o abajo) + clave |
   | 3 | sub arriba alineada al borde izquierdo de la clave, clave centrada, sub abajo alineada al borde derecho |
   | 4 | el de 3 + una línea de ruptura en Apple Garamond Italic, alineada al borde derecho de la clave |
   | Rol | Fuente y tamaño (px sobre 1920) |
   | --- | --- |
   | sub | SF Pro Display Regular, 60 (Ger usó 60 en Pablo R1, VHT 8 y la prensa; 72 le quedó "muy grande") |
   | clave | SF Pro Display Bold o Apple Garamond Italic, 110 a 126; hasta 179 si es corta |
   | ruptura (patrón 4) | Apple Garamond Italic, más grande que las subs y nunca más que la clave |
   - **Mayúsculas solo si el texto es irregular** (compactan el bloque). Ejemplo de Ger: "EN LA NOCHE" a 77.
   - **Aire mínimo** entre líneas ("menos de un milímetro"), sin tocarse; **bordes alineados**; que no tape la cara.
   - Los patrones se pueden encadenar uno detrás de otro, sin pisarse.
   - **Patrón de 1:** la clave sola, para énfasis y para el cierre. El de 4, muy de vez en cuando.
   - **Modo de fusión según el fondo** (`fusion`): Superposición en fondos claros, y ahí sin sombras; Diferencia
     en fondos oscuros; normal sobre la persona.
   - **Salida:** el preset **nuevo fade** de Ger en todos los textos (regla de Ger, 22/12), nunca `TR FADE OUT` ni una disolución suelta; la entrada es la animación.
   - Espaciado de texto en pantallas: −45.
   (fuente: formación que tomó Ger, Incubadora Edición del Instituto Código Negro; si choca con un tutorial de Ger, manda el de Ger).
   - `guardar_plan` revisa la cantidad de líneas, el orden y los tamaños. El borrador los dibuja con las fuentes
     y medidas reales de `recursos/fuentes` (tamaños como en Premiere y bordes alineados; `renderizar_borrador`
     dice en `medidasDeTexto` qué archivos usó) y con la animación aproximada; el armado fino es en Premiere, con el
     marcador "Patrón de N" del XML.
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

- **Bloques que no parten ideas:** los automáticos ya no cierran en una palabra de enlace ("y", "que", "de"...), no mezclan lo de antes y lo de después de un salto de tema y salen sin comas ni puntos. Si igual parten una frase, armalos a mano en `subtitulos.bloques` (`texto`, `desde`, `hasta`): reemplazan a los automáticos.
- **Patrones y subtítulos comunes:** las palabras de un patrón no se repiten en los subtítulos y ninguno se muestra mientras el patrón está en pantalla. Revisalo igual en el SRT.
- **Acabado en el borrador:** `glow` y `rgb` (por defecto activos) imitan el glow en dos fases y el RGB de Ger; el ruido y las animaciones exactas se hacen en Premiere con sus presets.

### Reglas de tamaño y densidad de los patrones (corrección de Ger sobre la prueba de Pablo, 12/12/2026)
- **Subpalabras: siempre 50, SF Pro Display Regular.** No se agrandan.
- **La clave no tiene tamaño fijo:** se agranda hasta que casi toque el margen. No pongas `tamano` en la clave: el puente la ajusta sola al ancho (con tope 200). Poné `tamano` solo para achicarla si tapa la cara.
- **Patrón de 4:** la última línea va en Apple Garamond, parecida a la línea del medio de un patrón de 3 pero un poco más chica (el puente la deja en 112 como mucho, nunca más del 92 % de su clave).
- **La clave puede ir en Garamond** (`fuente: "garamond-italic"` en la clave), sobre todo en patrones de 2 y 3: "quedate / porque este video", "que tienen / un puesto laboral / importante", "muchísimo / estrés".
- **Mayúsculas solo a veces:** "EN LA NOCHE", "DE CLIENTAS", "Y LA GRASA". La mayoría va en minúscula.
- **Densidad:** en un video de venta de 1:30 Ger usa patrones casi de corrido (16 en el primer minuto), no 8 sueltos. Casi cada frase es un patrón de 1, 2, 3 o 4, y la clave puede ser la frase entera ("es para vos", "los antojos", "que genera", "empiezan a aparecer", "a causa de esto?"), no solo un sustantivo.
- **No saques frases para acortar** si Ger no lo pidió: "¿Qué es lo que le sucede / a causa de esto?" era un patrón suyo.
- **Fondo claro:** sobre pantallas blancas el texto va negro (`tinta: "negra"`) y el bloque centrado en el cuadro (`posicion: "centro"`).
- **Patrón de 2:** la subpalabra va centrada (`alinea: "centro"`, por defecto); a veces Ger la corre a la izquierda o a la derecha de la clave (`alinea`).
- **Cómo lo dibuja el borrador:** con las fuentes de Ger en `recursos/fuentes`, el puente mide letra por letra, apila las líneas pegadas sin que se toquen y anima cuadro por cuadro con los recorridos de SLIDE LEFT, SLIDE RIGHT y Slide up CLEAN. No hace falta ningún script aparte. Si falta una fuente, ese patrón sale con medidas estimadas: avisalo.
- Ejemplo completo de Ger para este video, en orden: si sos / **una mujer** / mayor / *de 30 años* · que sufre ansiedad / **EN LA NOCHE** · *quedate* / porque este video · **es para vos** · la mayoría / **DE CLIENTAS** / de mi programa / *son mujeres* · que tienen / *un puesto laboral* / importante · manejan / **un negocio** · y eso sabemos / **que genera** (negra) · muchísimo / *estrés* (negra) · ¿Qué es lo que le sucede / **a causa de esto?** · y cuando llega la noche / **empiezan a aparecer** · **los antojos** · no lleguen / **Y LA GRASA** / mucho menos / *desaparezca* · con un / *nutricionista* / de manera · lo más / **rápido posible** (negra) · Además les / **damos a todas**.

- **Texto sobre B-roll (corrección de Ger, 12/12/2026):** cuando el patrón o el subtítulo cae sobre un B-roll, va **centrado en el medio de la toma** (`posicion: "centro"` en el patrón) y **sin el degradé `black.png`**. El degradé es solo para los planos de la persona a cámara. El puente centra solo los subtítulos comunes sobre B-roll (y los parte en el borde), y `guardar_plan` avisa si un patrón sobre B-roll no está en `posicion: "centro"` o si cruza el borde de un B-roll: ahí alargá o acortá uno de los dos. Excepción: si centrado tapa lo que muestra el B-roll (un ícono), poné `textoAbajo: true` en ese B-roll. Sobre un B-roll claro y con letras (un chat), el blanco no se lee: tinta negra con una franja clara detrás, y avisale a Ger.
- **Subpalabras en 50:** confirmado por Ger también para los patrones de 2 ("dejalas así por ahora"); el ajuste fino se hará cuando el agente trabaje dentro de Premiere.

## En el plan
`subtitulos` (activar, palabrasPorBloque, maxCaracteres, duracionMinima, resaltar, mayusculas, fuente, tamano) y
`patrones[]` (tipo, desde, hasta, lineas con texto, rol, tamano, fuente y mayusculas; animacion, glow, posicion).
En Premiere se importa `subtitulos.srt`.

- **Clave que empieza o termina con una letra que baja (q, p, g, j, y), corrección de Ger en Pablo R1:** la línea chica que va debajo no se centra ni se alinea con el borde de esa letra. Arranca justo donde termina la letra que baja (en "quedate / porque este video", a la derecha del palo de la q) y queda pegada bajo el resto de la palabra. En el plan: `alinea: "izquierda"` (o `"derecha"` si la que baja es la última letra); el puente corre la línea solo.
- **Clave que empieza o termina con una letra alta (l, d, b, h, t), corrección de Ger en Pablo R1:** la línea chica que va arriba no se pone encima de esa letra. Va al lado (en "vienen / las ganas de la / hamburguesa", "vienen" arranca a la derecha del palo de la "l") y baja hasta acoplarse sobre las letras bajas. El puente lo hace solo en los patrones de 3 y 4, siempre que la línea siga entrando dentro del ancho de la clave. En los de 2 no se aplica sola (Ger aprobó acoples de 2 con clave que empieza en letra alta, como "Además les / damos a todas"): si hace falta, se corre con `lineas[].dx`.
- **Clave con palitos que tapan las chicas (consejo de Ger, 13/12, para los próximos videos):** si la clave tiene letras altas (l, t, d) o una palabra que sobresale y las líneas chicas quedan tapadas o chocan, se dan vuelta los bordes del patrón de 3. La chica de arriba va a la derecha, pasando el palito, sobre la parte lisa de la clave: en "y mostrarle / el acto de amor / que estás haciendo", "y mostrarle" va arriba de "amor", después de la "t" y la "d". La chica de abajo va a la izquierda. En el plan: `alinea: "derecha"` en la de arriba y `"izquierda"` en la de abajo, o `lineas[].dx` para el ajuste fino. Si la clave tiene tantos palitos que igual no entra bien, se escribe en MAYÚSCULAS, así su borde de arriba queda liso y las chicas se acomodan tranquilas. Mostrale la hoja de capturas para confirmar.
- **Patrón de 4:** la última línea en Garamond va bien pegada a la línea chica de arriba, casi tocándola (en la captura de Ger, el punto de la j de "son mujeres" queda al ras de "de mi programa"), con los bordes derechos al ras de la clave.
- **Acoplar las líneas (regla de Ger, Pablo R1):** las líneas chicas se acomodan sobre la palabra grande aprovechando sus huecos, sin tocarse: una línea de arriba baja sobre las letras bajas, una de abajo sube al lado de las que bajan. El puente lo hace solo midiendo la silueta real de las letras (hace falta `recursos/fuentes`). En el patrón de 2, `alinea` por defecto es `"auto"`: centrada, salvo que corrida a un costado entre bastante más. `"izquierda"`, `"centro"` y `"derecha"` la fijan a mano. En los de 3 y 4 se respetan los bordes: la de arriba a la izquierda, las de abajo a la derecha. El aire es de 8 px entre líneas y 3 px para la ruptura (a confirmar por Ger: en sus capturas a veces se rozan). Antes de entregar, mirá en la hoja de capturas que ninguna quede rara por acoplarse de más.
- **Cuándo fijar la alineación a mano:** `auto` ya pone la línea chica al lado de la letra que baja cuando va debajo. Pero Ger a veces la lleva a la izquierda sin que haya una regla clara (en Pablo R1: "y eso sabemos / que genera" y "lo más / rápido posible"): mirá sus capturas de referencia y, si el patrón se parece, poné `alinea: "izquierda"`. Para un ajuste fino de una línea, `lineas[].dx` la corre en px. Un patrón que Ger ya aprobó no se vuelve a mover: fijá su alineación en el plan.
- **El patrón de 3 tiene una sola forma (corrección de Ger, Pablo R1):** línea chica arriba al borde izquierdo / clave grande al medio / línea chica abajo al borde derecho, como "que tienen / *un puesto laboral* / importante". No se arma con las dos chicas arriba y la grande abajo, aunque la palabra más importante sea la última: si Ger da el corte ("vienen / las ganas de la / hamburguesa"), la del medio es la grande. Si hace falta que dos líneas chicas queden apiladas en otro patrón, `lineas[].animacion: "slide-up-clean"` evita que se vean corridas entre sí mientras entran.

## Sombra de los textos normales (corrección de Ger, Pablo R1 v12)

Los subtítulos comunes no llevan sombra dura ni corrida. Llevan una sombra negra difusa, sin corrimiento, más expandida y sutil, como en las referencias. El puente ya la pone sola (copia negra detrás: borde 5, blur 15, 55 % de opacidad). Si un texto blanco queda sobre un fondo claro y se pierde, se le agranda esa sombra en vez de oscurecer la toma.

## Tamaños de texto en Premiere (dicho por Ger, 13/12)

- Texto normal: 60.
- Palabras destacadas de los patrones: tamaño entre 70 y 80, agrandadas hasta llegar justo al borde, sin exagerar y manteniendo la estética de los patrones aprobados.
- Las chicas de los patrones siguen en 50.

## Sombra y fade de los textos en Premiere (corrección de Ger, 13/12)

- Todos los textos llevan el preset **`TR - Drop Shadow` dos veces** (el que Ger usa en su R22). No es `TR - Drop Shadow For Text`: ese es más ancho y oscurece la palabra de al lado y las pantallas.
- **Texto negro sobre pantalla blanca no lleva sombra.** En los textos con brillo, la sombra va solo en el texto principal.
- Todos los textos llevan el preset **nuevo fade** de Ger.
- Las líneas chicas de un patrón nunca quedan centradas ni flotando: van pegadas a la palabra grande, como en sus capturas. Antes de entregar se revisan los patrones uno por uno con captura.
- Las chicas de los patrones van en 60, como las dejó Ger en Pablo R1, VHT 8 y la prensa (antes se dudaba entre 50 y 60).

## Altura de los subtítulos (regla de Ger, 13/12)

Con la persona en cámara, los subtítulos y los patrones van con el **centro del bloque a la altura del pecho o el escote de la persona**, centrados a lo ancho. No es un porcentaje fijo: cambia con el encuadre. Ger marcó su línea en dos videos y cayó al 64 % del alto en Pablo R1 y al 54 % en VHT V1 (TLPZ), en los dos casos a esa altura del cuerpo. Nunca tapa la boca ni la barbilla; si un bloque alto llega ahí, se alinea para que su borde superior no pase de la barbilla. En cada video nuevo se busca esa altura, se le muestra a Ger una captura con la línea y recién ahí se fija. Sobre B-roll y pantallas sigue valiendo centrar el texto en la toma o repartirlo según el diseño. Se comprueba midiendo la tinta en un cuadro exportado.

Corrección de Ger (Dariana V9, 22/12): los subtítulos habían quedado al 73 % del alto, muy abajo en todo el video, mientras los patrones estaban al 60-65 %. Los subtítulos van a la misma altura que los patrones del video, no más abajo. Antes de mostrar un borrador se compara un cuadro con subtítulo y uno con patrón.

Lección: cuando Ger manda una captura con una guía marcada, la referencia es la guía, no donde está el texto en ese momento. Ante la duda, preguntar qué marca antes de mover todo.

## Modelo de textos de Ger (VHT V1, 13/12)

Ger armó a mano los 56 textos de VHT V1: subtítulos y patrones, con sus efectos, entradas, salidas, sombras y el brillo de las palabras clave. Quedaron en la memoria de edición como "modelo de textos de Ger - VHT V1", junto con un proyecto plantilla. En los próximos videos se copian sus clips tal cual y se cambian solo el texto, el lugar y la duración. Así se arman sus textos, en vez de inventarlos desde cero. Es el modelo por defecto para todos los clientes: Ger casi siempre usa estos mismos efectos y rara vez los cambia. Lo único que cambia según el cliente son los colores. El modo de fusión del brillo quedó guardado como un número en el archivo. Fijate en la primera previa que se conserve al copiar.

## Sin comas ni puntos y largo de los bloques (regla de Ger, 16/12)

Los subtítulos y cualquier texto en pantalla nunca llevan comas ni puntos. Los signos de pregunta y exclamación se dejan. Cada bloque tiene como máximo 20 caracteres. El tiempo de cada bloque sigue el habla: los 2,5 segundos son solo una referencia al crearlos, no un máximo (Ger: "dejalos siguiendo el habla"). Se parten desde el principio, cada parte entra cuando arranca su palabra, y se controla con una pasada automática antes de mostrarle nada a Ger. En el panel no se puede editar el texto de un gráfico, así que si hay que corregir texto se hace en el archivo, sobre el último guardado de Ger.

Excepción: una cifra como "$1,000" lleva la coma de miles, porque es parte del número y no puntuación (Ger lo pidió así en VHT 5).

## Textos sobre B-roll siempre centrados (regla de Ger, 17/12)

Cuando un subtítulo o texto cae sobre un B-roll, va siempre centrado en horizontal en el cuadro, con alineación centrada, dentro de los márgenes seguros. Ger lo pidió en el V2 de Dariana: "deja como regla que los textos en los broll siempre esten centrados".

- **Virtual Hero (VH 24), solo este cliente. Subtítulos bajo pantallas (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** si se escucha una pregunta mientras hay una pantalla, esa pregunta también lleva subtítulo.
