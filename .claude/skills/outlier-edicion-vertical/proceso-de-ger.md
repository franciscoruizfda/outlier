# Proceso de edición de Ger

Guía base y roadmap del agente de edición. Es el orden en que edita Ger y manda sobre cualquier otra fuente
(Ger > formaciones que Ger tomó y Diego Hernández > base de las skills). Fuente: Ger, 10/12/2026, y sus tutoriales en `formacion/ger` de la memoria.

## El orden

| # | Etapa | Qué hace Ger | Skill del agente |
| --- | --- | --- | --- |
| 1 | Revisar el material | Mira los crudos y decide cómo está el audio, si el color necesita corrección (si no, no se toca) y si es storytelling o no, con qué objetivo. Recién después edita | 02 material, 03 mapa de escenas |
| 2 | Ordenar en carpetas | Plantilla "00_NOMBRE DE TU PROYECTO" con el nombre del cliente: 01. MEDIA (01. FOOTAGE, 02. AUDIO con 01. AUDIO DIRECTO y 02. SFX, 03. MÚSICA, 04. GRÁFICOS), 02. PROYECTOS (AFTER EFFECTS, PREMIERE PRO), 03. RENDERS (HORIZONTAL, VERTICAL). Una subcarpeta R1, R2… por video en cada una; todo recurso usado se copia a la suya | 02 material (`preparar_proyecto`, `copiar_a_proyecto`) |
| 3 | Ordenar en Premiere y encuadrar | Secuencia 1080 × 1920, 23,976 fps, 48 kHz, píxeles cuadrados, ProRes 422 LT, espacio "VERTICAL COMODO". Bins naranja: AUDIO, BROLL, FOOTAGE, ICONS, MUSICA, SFX, TRANSICIONES. Crudos a FOOTAGE y a la línea de tiempo uno por uno y en orden (todos juntos, Premiere invierte el orden). Encuadre antes de recortar: 4K a escala 50, copiar Movimiento a todos, alinear por el cuerpo | 02 material, 06 encuadre, XML de Premiere |
| 4 | Recortar | Recorte lo más limpio posible, con ritmo de la música o de lo que narra el cliente. Un fotograma antes de que empiece la voz y un poco después de que termine, nunca al ras. Casi siempre sin respiraciones. D para avanzar, X para borrar | 04 recortes |
| 5 | Mejorar la voz | Preset "Mejora Audio": EQ paramétrico (preset Limitador, banda L 120 Hz +9 dB, HP 55 Hz a 24 dB/oct), Cancelar reverberación (ligera) y Mastering (sin picos ni estante superior, Tubo de 80 a 20). Ganancia con G (+2 a +4 dB) hasta picos de −6 a −3 dB y copiar a todos los clips. Reducción de ruido solo si hace falta; Adobe Podcast solo si el cliente acepta | 05 audio |
| 6 | Corregir color (solo si hace falta) | Si viene en log, LUT específico de log (hay unos 4 en recursos) y ajuste a criterio: nunca dejar el LUT solo porque satura | 07 color |
| 7 | Narrativa sonora (si el video tiene muchos cambios de tono o ritmo) | Antes de elegir música: un color de etiqueta por tramo según el tono (por ejemplo, marrón problema y melancólico, verde solución y enérgico) y una canción por mood según BPM y frecuencias. El cambio va en el riser de la canción, marcado con M, a −3 dB y con fundido. Hasta 7 cambios de mood en un reel (base teórica: ficha de Diego, sección 3) | 11 música, paso 0 |
| 8 | Música | Después de corregir color y antes de subtitular. En venta o video poco narrativo, un tema general de fondo; en storytelling o desarrollo narrativo, la música que construye la narrativa | 11 música |
| 9 | Subtitular | Corregir la transcripción (ortografía, sin comas ni puntos) y preparar los patrones de texto | 08 subtítulos |
| 10 | Montaje | B-roll, pantallas y todo el armado visual | 09 textos y motion, 10 B-roll |
| 11 | Efectos | Con todo montado: efectos en pantallas animadas, B-roll y también en los subtítulos (glow, ruido) | 09, 10 |
| 12 | Animar los textos | Animación y efectos de subtítulos y textos | 08, 09 |
| 13 | Diseño sonoro | Pausar la música, sacar las voces y trabajar solo el sonido: qué lleva sonido, cambios de ritmo, dónde cambiar o transicionar la música | 11 SFX |

## Patrones de texto

Se repiten en las referencias y son estéticos:

- **Patrón de 2:** palabra clave + una subpalabra arriba o abajo.
- **Patrón de 3:** palabra clave en el medio + subpalabras arriba y abajo.
- **Patrón de 4:** como el de 3, con otra palabra importante abajo.

La palabra clave siempre va en el medio y destacada.

Detalle del tutorial "Patrones de Texto":

| Rol | Fuente y tamaño (px sobre 1920) |
| --- | --- |
| Subpalabras | SF Pro Display Regular, 50 a 60 |
| Clave | SF Pro Display Bold o Apple Garamond Italic, 110 a 126 (hasta 179 si es corta) |
| Ruptura (patrón de 4) | Apple Garamond Italic, más grande que las subs y nunca más que la clave |

- En el de 3, la sub de arriba se alinea al borde izquierdo de la clave y la de abajo al borde derecho.
- Cada línea es un clip aparte, en el orden de la frase. Los patrones se pueden encadenar.
- Mayúsculas solo si el texto es irregular. Aire mínimo entre líneas, sin tocarse. Que no tape la cara.
- Base: SF Pro Display 60, sin la sombra por defecto, pie de gráfico, TR - Drop Shadow x2; degradé `black.png` si hace falta.
- Efectos (los únicos): Drop Shadow x2 y RGB + NOISE en todo; glow en dos fases en la clave (Black Pro Mist y Black Pro Mist - 20).
- Animación: SLIDE LEFT y SLIDE RIGHT alternadas por línea; Slide up CLEAN al bloque si ya hubo muchas; a veces
  TR - Flicker. MOGRT: solo "Apple Text Animation 2".

Configuración de subtítulos en Premiere (Transcribir y crear subtítulos), base para que los patrones salgan bien:

| Opción | Valor |
| --- | --- |
| Diseño | Una sola línea |
| Longitud máxima | 20 caracteres |
| Duración mínima | 2,5 segundos |
| Espacio entre subtítulos | 0 fotogramas |

## Pendiente de Ger

- [x] Estructura exacta de carpetas del proyecto (tutorial de Ger).
- [x] Presets de voz: preset "Mejora Audio" con sus valores (tutorial de Ger).
- [x] Plantilla "00_NOMBRE DE TU PROYECTO" y preset "Mejora Audio" en recursos. Si Premiere no guarda bien el EQ del preset, se ajusta a mano a los valores del tutorial.
- [x] Material en log (Sony S-Log3): preset "VIDIT CC" directo sobre el video original, bajando levemente la saturación según el video. Alternativa, nunca junto con el preset: perfil del clip en Lumetri > Configuración, LUT de entrada en "Ninguno", Viewer Gamma 2.4, tonos "By Channel" y bajar exposición a ojo. Los 4 LUTs de `recursos/luts/LUT LOG` quedan como alternativa, nunca junto con esto.
- [x] Patrones de texto (2, 3 y 4) con tamaños, fuentes y presets (tutorial de Ger).
- [x] Efectos y animación de textos (tutorial de Ger).
- [x] Pantallas animadas (formación que tomó Ger; receta en la skill 09).
- [ ] Cómo trata el B-roll (efectos).
- [ ] Fuentes "Great Vibes" y "Romhead", si las usa como alternativa (no están en recursos).
