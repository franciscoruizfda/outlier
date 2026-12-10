# Proceso de edición de Ger

Guía base y roadmap del agente de edición. Es el orden en que edita Ger y manda sobre cualquier otra fuente
(Ger > Diego Hernández > base de las skills). Fuente: Ger, 10/12/2026.

## El orden

| # | Etapa | Qué hace Ger | Skill del agente |
| --- | --- | --- | --- |
| 1 | Revisar el material | Mira los crudos y define a dónde apunta el video y qué quiere transmitir el cliente | 02 material, 03 mapa de escenas |
| 2 | Ordenar en carpetas | Carpeta raíz del proyecto con subcarpetas (footage, SFX, gráficos, proyectos, render, etc.) | 02 material |
| 3 | Ordenar en Premiere | Bins espejo: crudos o footage, música, sonido, etc. Cada recurso nuevo va a su bin | 02 material, XML de Premiere |
| 4 | Recortar | Crudo principal a la línea de tiempo; recorte lo más limpio posible, con ritmo de la música o de lo que narra el cliente | 04 recortes |
| 5 | Mejorar la voz | Presets propios de mastering, quitar reverberación y EQ paramétrica; sirven para casi cualquier micrófono | 05 audio |
| 6 | Corregir color (solo si hace falta) | Si viene en log, LUT específico de log (hay unos 4 en recursos) y ajuste a criterio: nunca dejar el LUT solo porque satura | 07 color |
| 7 | Narrativa sonora (si el video tiene muchos cambios de tono o ritmo) | Antes de elegir música: marcar por tramo qué tiene que sentir el público y dónde cambia el tono o el ritmo, para que la música y el sonido acompañen esa curva (como lo explica Diego Hernández, ficha de Diego, sección 3 "Narrativa sonora y curvas emocionales") | 11 música, paso 0 |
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

Configuración de subtítulos en Premiere (Transcribir y crear subtítulos), base para que los patrones salgan bien:

| Opción | Valor |
| --- | --- |
| Diseño | Una sola línea |
| Longitud máxima | 20 caracteres |
| Duración mínima | 2,5 segundos |
| Espacio entre subtítulos | 0 fotogramas |

## Pendiente de Ger

- [ ] Estructura exacta de carpetas del proyecto (Ger la pasa).
- [ ] Presets de voz: nombres y orden de la cadena (mastering, de-reverb, EQ paramétrica).
- [ ] Cuáles son los LUTs de log en recursos y cómo los ajusta.
- [ ] Ejemplos de cada patrón de texto (2, 3 y 4) y sus MOGRTs.
- [ ] Efectos de pantallas y subtítulos (glow, ruido) y cómo anima los textos.
