---
name: estilo-virtual-hero
description: Estilo de edición de Ger para el cliente Virtual Hero (TLPZ, videos VHT, verticales 1080x1920 de entrevistas, objeciones y rankings). Usar antes de editar, corregir o revisar cualquier video VHT o de Virtual Hero, y antes de cada previa. No mezclar con el estilo de Dariana ni de otros clientes. Incluye también las reglas de edición del agente que valen para todo.
---

# Estilo Virtual Hero (TLPZ · VHT)

Armado el 23-12-2026 desde la memoria de edición y el hilo de trabajo. Ger lo revisó y aprobó el 23-12 ("esta todo bien").

Este estilo es parte de un todo (Ger, 23-12): se aplica **junto con las reglas generales de edición**, nunca solo. Antes de editar se leen `outlier-edicion-vertical` (con sus pasos `outlier-edicion-01-referencia` a `outlier-edicion-13-entrega-y-correcciones`), `outlier-memoria-edicion` y, en la PC de Ger, `D:\Outlier\Memoria de edicion\lecciones\clientes\reglas-para-todos-los-clientes.md`. Este archivo suma lo propio del cliente; lo general (cortes, audio, decibeles, suavizado, bordes, control antes de mostrar, licencias, disco E) sigue valiendo igual.

Marcas: **[regla]** dicha o confirmada por Ger · **[video]** vale para ese video · **[propuesta]** del agente, sin OK de Ger (no aplicar sin preguntar).
Fuentes: `Memoria de edicion\lecciones\clientes\virtual-hero.md`, `reglas-para-todos-los-clientes.md`, `lecciones\vertical\correcciones-de-ger-diciembre-2026.md`, `vht-v1-*.md`, `formacion\ger\12-modelo-de-textos-vht-v1.md`, `10-presets-de-movimiento-de-ger.md`.

## 0. Antes de tocar nada
- [regla] "Es un depende del enfoque": en cada video propongo el estilo (mapa de escenas) y Ger confirma.
- [regla] Paso a paso, consultando antes. Trabajo en la copia "- efectos", nunca en el original de Ger. Una sola secuencia OUTLIER por trabajo.
- [regla] Si Ger editó y guardó el proyecto, parto de su versión (comparo antes) y no toco lo que él corrigió.
- [regla] Guardar: Archivo > Guardar, solo la copia de trabajo, con respaldo antes.
- Proyectos: `E:\CLIENTES\TLPZ Agency\00_NOMBRE DE TU PROYECTO\02. PROYECTOS\PREMIERE PRO\`. Previas y exportes en `…\03. RENDERS\VERTICAL\<video>\previas\` (disco E).

## 1. Cortes
- [regla] Ninguna palabra comida. El clip entra 1 cuadro antes de la voz y sale 1 cuadro después, medido en la onda de la toma entera, no con Whisper (Ger, 23-12: "un frame antes y ahi cortas y si termina un frame despues"). Se mide sobre lo que quedó en la secuencia. Ger (VHT 18): "segundo 46 se corta "por llamada" y dice por llama extendelo 0,50 seg".
- [regla] Afuera las pausas muertas del final de cada toma ("es como el después de cada toma", VHT 4), los "ok", risas, "gracias" y charla fuera de tema.
- [regla] Entrevistas: sacar respuestas que no suman aunque sean graciosas ("En moto", "no miento miento", VHT 7). Ante la duda, preguntar.
- Material a 59,94 fps (VHT 21): pedir entrada/salida = (cuadro+0,6)·1001/24000 para que caigan exactos.

## 2. Textos (modelo: los textos que animó Ger en VHT V1)
- [regla] **Poppins en todo**: Medium (o Regular) para el subtítulo común, **Bold con brillo** para la palabra clave. Nunca Garamond ni fuentes de otros clientes ("vht es poppins tanto en texto normal como en los destacados", 15-12).
- [regla] Copiar los clips de Ger (`D:\Outlier\Trabajos\_panel\plantillas\modelo de textos de Ger - VHT V1.prproj`) y cambiar texto, posición y duración. No rehacer a mano.
  - Blanco. Chica y línea sola: Poppins Regular, tamaño de fuente 60 con Escala del texto 100. Clave: Poppins Bold, tamaño 75 con Escala del texto 165 (baja si es larga: mín(165, 2050/letras)); se ve como unos 124.
  - Efectos por clip: 2 sombras paralelas (negra 80 %, 135°, dist. 5, suav. 102), 2 Transformar (entrada y salida, obturación 360), desenfoque de entrada (gaussiano 20→1 o VR 50→0 desde abajo), ruido 10 %, error cromático VR. La chica de abajo sin ruido ni cromático.
  - Brillo de la clave: dos copias encima con Incrustación por luminancia (100/46) y desenfoque 20 y 489.
  - Pistas: clave V12, brillos V13-V14, chica arriba V15, chica abajo V16 (números de VHT V1); en VHT 17/18/21: clave V11-V13, arriba V14, abajo V15.
- [regla] Entradas con los presets de Ger: `SLIDE LEFT`, `SLIDE RIGHT`, `Slide up CLEAN`. **Salida siempre `nuevo fade`** ("y siempre usar MI PRESET DE NUEVO FADE"). **Nunca `TR - Fade Out`** ("ES MUY MALO").
- [regla] Patrones: nunca un texto encima de otro, nunca aparecen juntos: primero una palabra y después la otra, cada una cuando se dice, **siempre con animaciones opuestas** (izquierda/derecha, arriba/abajo).
- [regla] Patrón de dos líneas (VHT 8, final aprobado: "Tres días" / "literal"): arriba Poppins Medium tamaño 60, Escala 100; abajo Poppins Bold tamaño 90 con Escala de Movimiento 88,9 (se ve como 80). Es otro patrón que el de la plantilla V1: por defecto va V1, y este solo para el patrón de dos líneas. (Medido en los archivos el 23-12.)
- [regla] Línea chica pegada a la clave (VHT 18, default): a 12 px (9 a 14) de las letras que tiene JUSTO DEBAJO, colas incluidas, no de la letra más alta de toda la clave: sobre letras bajas ("muc", "nos") baja más y puede quedar al lado de una h o una d sin tocarla (VH 24, 23-12-2026: "hay patrones muy separados", confirmado con "esta perfecto, dejalo como regla"). Con números, contar también la coma y el $. Medir cada patrón en el cuadro exportado con `TLPZ - VHT 24\scripts\hueco-mio.py` y mandar la hoja de patrones, alineada al borde izquierdo de la clave; centrada si mide ≥75 % del ancho. Medida de Ger: "a vender más de / 700 MIL DÓLARES". Herramienta `TLPZ - VHT 17\scripts\arriba-ger.py`; revisar cuadros con grilla de 10 px.
- [regla] Sin comas ni puntos (quedan ¿? ¡! y la coma de miles: $1,000). Bloques de un renglón ≤20 caracteres, siguiendo el habla, ≤2,5 s.
- [regla] Subtítulos con la persona: a la altura del pecho (VHT V1 ~54 % del alto), sin tapar boca ni barbilla; en entrevistas, revisar a cada persona y bajarlos lo necesario (VHT 7: 220 px). Captura a Ger antes de fijar.
- [regla] Patrones en entrevistas: donde quede más cómodo, entre entrevistador y entrevistado, sin tapar caras, encajando con los íconos (VHT 8).
- [regla] `black.png` dos veces debajo de los subtítulos, de punta a punta del video y siempre controlado antes de la previa (VH 24: "te falto el degradado png x2"), solo sobre la persona. `TR - Drop Shadow` x2. Fondo blanco: texto negro sin sombra.
- [regla] Textos de pantallas: editables, clonados de un patrón de Ger con SLIDE + nuevo fade; nunca PNG.

## 3. Colores e íconos
- [regla] Azul y lima de la referencia "objeción esposa": lima **#D4ED5D** (clave, borde, tildes), azul etiqueta #2F3970, azul tarjeta #31305F-#363160, blanco. Logo `Logo verde principal.png` (#C8DA37) — en V1 Ger lo sacó.
- [regla] Fichas: degradé azul, grilla (MotionPulse - Grid Overlay), borde y brillo lima, ícono lima. Íconos de Flaticon con esa estética (los Fluent 3D quedaron "demasiado sencillos"), con pop, rotación y fade suave.
- [regla] Íconos de Flaticon: solo para ese video, anotando autor y link; nunca van al inventario del cliente.
- [regla] Íconos en entrevistas: centrados arriba (x 540, y ~432), no a los costados ("quedan raros a los costados"). Nunca por encima de y 250. Si tapan a la persona van **detrás** (recorte de silueta, revisado cuadro por cuadro); si no entran bien detrás, **debajo de los textos con medio cm de separación** (VHT 17).
- [regla] Una ficha termina con el tramo de la persona que la nombra.
- [regla] Zona segura: todo gráfico con aire antes del borde, sin tapar caras. [propuesta] nada arriba de y 250 ni abajo de y 1540, 90 px a la izquierda y 120 a la derecha.

## 4. Zooms, animación y transiciones
- [regla] Zooms leves 100→120 y 120→100, con curvas, nunca de golpe. El zoom out arranca donde terminó el zoom in. Presets `Zoom In Ger smooth` (1,67 s) / `Zoom out Ger smooth` (1,71 s).
- [regla] **Suavizar animaciones** (22-12): "en el ultimo keyframe ponerle suavizar entrada y en el primero suavizar salida, despues desplegas la palomita de los keyframes y arrastras el brasito a la izquierda". Dos claves por movimiento (o dos por etapa si tiene varias; nunca borrar etapas de un vaivén). En archivo: primera `5,0,0,0.1667,0,0.3333`; en la última, **velocidad de llegada 0 con el bracito al 100 %** (influencia de entrada 1) en **todas** las propiedades que se mueven: Posición, Escala (zooms y fichas), Rotación y las claves de las transiciones. Así queda con el método de Ger: "Suavizar entrada" deja velocidad 0 con influencia 0,3333 y arrastrar el bracito a la izquierda la lleva a 1. El tipo de clave sigue en 5 y la tilde queda en "Curva", así que eso no sirve para controlar: se controla que cada clave llegue a 0. Excepción: los presets de Ger (SLIDE, `nuevo fade`, Zoom In/Out Ger smooth y los demás) conservan sus propias curvas. ~~Escala a 0,244 veces la velocidad media; Rotación a 0,07~~: corregido el 23-12 en VH 24, porque así los zooms y fichas llegaban con velocidad y frenaban de golpe, y Ger dijo que no estaban suavizados "como te enseñé". "No me sirve que le pongas curva": se controla mirando el movimiento.
- [regla] Movimientos largos, no de 6-10 cuadros: lo que corrigió Ger en VHT 17: puerta 8→32 cuadros, llamador 8→36, paraguas 11→15, casa 8→18. Entradas de piezas ~19-20 cuadros, zooms 21-60.
- [regla] Una o dos transiciones por video, bien repartidas (cambio de idea, entrada a pantalla, antes del CTA), de los presets de Ger en capa de ajuste (quemado / destello / wipe flash / Ger flash 1-2 / Zoom out clean Ger), con sonido.
- [regla] Borde negro: antes de cada previa `_herramientas\bordes.py video.mp4` con 0 tramos (en VHT 21 un zoom dejaba la toma en 0.504:0.504).
- [regla] Pantallas ilustradas: las diseña el diseñador de pantallas (Freepik/Magnific) y Ger aprueba la imagen quieta antes de animar. Números y textos completos dentro de los márgenes (VHT 18: "el millon se escapa de los marguenes"); los objetos sí pueden salir cortados por el borde. Al cliente se le entrega solo el video renderizado, nunca un editable con esos recursos.
- [regla] Pantallas con dibujo y texto: centrar todo el bloque en el cuadro (VHT V1). [video] VHT V1: máximo 3 pantallas.

## 5. Sonido (regla de decibeles, sin excepción, 22-12)
- [regla] "Sonido moderado" = **no llenar todo de sonidos**, cada uno con su porqué; NUNCA más bajo.
- [regla] Ganancia de clip: whoosh **-4** · slide **-4** (lleva whoosh) · pop **-4** · campana **-5** · flash **-5** · click **-5,5** (vel. 80 %) · literales **-7** (golpe de puerta incluido) · ambientes **-18** · UI/beeps/glitch **-5** · transiciones/zip **-4** · texturas **-4** · graves (bass drop, rumble, braams) **-8** · caja registradora **-7** · Apple Lock **-8** · white noise **-15** · impacto **-10 a -7** · riser **-8** · música -24 a -26.
- [regla] Whooshes **suaves de por sí**: si uno suena fuerte a -4, se cambia por otro más suave del pack; el número no se baja (VH 24, 23-12: Ger bajó a mano a -11 unos que sonaban fuertes y se cambiaron por suaves a -4; a confirmar con Ger en la previa 4).
- [regla] Whoosh en cada zoom leve y un sonido propio en cada objeto que se mueve en una pantalla (VHT 17: "los movimientos de los objetos en las animaciones no tienen sonido").
- [regla] Whoosh suaves de origen (VH 24: "muy fuertes los sonidos que elegiste para los wooshes"): elegir de `Animation Sounds\Transition` archivos de rms -14 a -21, variados y sin repetir seguido, a -4. Nada de Quick, Flyby ni Quick Deep (rms -5 a -8). Lo que Ger baja a mano se respeta aunque quede fuera de tabla, y se le informa.
- [regla] **Montos con sonido de dinero (Ger, previa 2 de VHT 25, 23-12-2026: "si le pusiste sonido de dinero a los montos no se llegan a escuchar, cuando dice 4500 o 5000 no se escucha nada"):** cada monto en pantalla lleva caja registradora (-7) o moneda (-4) que entra con el número, variando entre montos seguidos. Se eligen archivos con pegada de origen; nunca Coin Drop Clink (casi no se oye) ni un pop. Si no se escucha se cambia el archivo, no el número. Se mide en el video exportado que sobresalga de la voz. Los pone `_herramientas\dinero.mjs`.
- [regla] Pack Animation Sounds. Reverb Gran salón solo en efectos, nunca en voz ni música (VHT 3, VHT 6). Pop de fichas: Synthetic Pop 06.
- [regla] Voz con preset Mejora Audio de Ger. Entrega a -14 LUFS, pico < -1 dB; si se pasa, se arregla en el máster, no bajando efectos.
- [regla] Antes de cada previa: `_herramientas\niveles-sfx.py proyecto.prproj "secuencia"` con 0 fuera de regla.
- Música: la elige Ger (proponer 2-3 de `recursos/musica/Libres para ads`). Usadas: After Dark instr. (V1), Over The Mountains (V5), Ever Changing (V6), Young Trizzy 02 (V8). Sin licencia solo si la elige él, avisando el riesgo. [video] VHT 17, 18 y 21 llevan música provisional (G Eazy Type, Need for speed, Young Trizzy 02) hasta que Ger la confirme.

## 6. Formatos que ya hicimos
- [video] **Batalla de objeciones** (VHT 2, 3, 4.2): cartel "Objection!" por detrás de las personas con rotoscopia, sin achicarlo (Ger lo llevó de 35 a 79 %). Recuadros dentro de la zona segura. Los tiempos de VHT 2 son conocimiento, no regla.
- [video] **Ranking** (VHT 6): números 1-10 a la izquierda, el actual en lima con pulso; "Número X" destacado; objeción en recuadro que no tapa.
- [video] **Entrevistas** (VHT 7, 8): formato simple, edición moderada, íconos "a lo sumo para que no quede tan plano"; VHT 8: arrancar sin silencio y riser hacia 0:04 "para generar tension"; Ger subió "vendí" y bajó el riser de -8 a -10.
- [video] **Adivina quién es** (VHT 9, cancelado): "es como un broll, es solo el texto y los numeros, no hace falta meterle zoom".
- [video] **VHT 17, 18, 21**: pantallas ilustradas (puerta, casa, paraguas, diana, regalo), fichas, 1-2 transiciones. Ger corrigió patrones y animaciones a mano: comparar su guardado antes de repetir.

## 7. Checklist antes de cada previa
1. Cortes a 1 cuadro antes y 1 después de la voz, medidos en la onda de la toma (ninguna palabra comida).
2. Cada patrón: un cuadro con todas sus líneas, sin encimarse, a 12 px medidos de las letras de abajo, entradas opuestas, `nuevo fade`, ningún `TR - Fade Out`.
3. Íconos/fichas dentro de la zona segura y sin tapar caras.
4. `black.png` x2 de punta a punta. Animaciones con 2 claves suavizadas (velocidad 0 en todas, `cola-a-cero.py --ver` con 0 mal) y duraciones largas; movimiento mirado en el video.
5. `niveles-sfx.py` = 0 fuera de regla; voz, música y SFX presentes en la línea de tiempo.
6. `bordes.py` = 0 tramos; -14 LUFS, pico < -1.
7. **`black.png` x2** debajo de los subtítulos en todos los planos de la persona (no sobre B-roll). Es control obligatorio de `previa.ps1`: si falta, la previa no se muestra (VH 24, 23-12: las dos pistas habían quedado vacías).
8. Preguntas que suenan durante una pantalla, con subtítulo.
9. Hoja de capturas con la previa, en disco E.

## 8. Reglas de edición del agente (valen en todos los clientes; parte del todo)
**Cómo trabajo con Ger**
- [regla] Paso a paso: te consulto antes y espero tu OK. Un tema por vez y no toco lo que no pediste. Las investigaciones quedan como propuesta hasta que las confirmes.
- [regla] Orden de mando: Ger > Diego Hernández (sus clases son regla) > formaciones de terceros (Código Negro: si chocan con tus tutoriales, mandan los tuyos) > base de las skills.
- [regla] Cada corrección tuya va a la Memoria de edición (salvo las muy puntuales que pidas no anotar) y la repaso antes de entregar.
- [regla] Antes de editar, identificar el cliente y leer su ficha en `Memoria de edicion\lecciones\clientes\`, junto con `reglas-para-todos-los-clientes.md`.
- [regla] Aviso antes de abrir o cerrar programas en tu PC y al terminar; cierro solo lo que abrí yo.

**Archivos y proyectos**
- [regla] Los originales no se tocan: trabajo en la copia "- efectos". Respaldo antes de cada cambio; nunca piso un archivo tuyo sin copia ni la versión anterior de un borrador.
- [regla] Guardado: yo voy a Archivo > Guardar en la copia de trabajo (no te pido Ctrl+S). Después respaldo y, si toco el archivo por fuera, cerrás sin guardar y reabrís.
- [regla] Una sola secuencia OUTLIER por trabajo; las pruebas van en un proyecto aparte y te aviso antes de crear otra.
- [regla] Si guardaste cambios en un proyecto, rearmo sobre tu versión, comparando antes; no desde cero.
- [regla] Panel de Premiere: solo modifica secuencias OUTLIER y nunca guarda. Tras cualquier fallo (por ejemplo insertarClip sin audio), releer la secuencia porque puede haber pisado clips.
- [regla] Zona de trabajo ordenada: cada prueba en `Trabajos\_zona de trabajo\Cliente - Video` (capturas, audio, scripts, notas, respaldos; las previas van a disco E); lo común en `Trabajos\_herramientas`. Ordenar es mover, no borrar. No borro archivos sin tu OK.
- [regla] Previas y exportes en disco E, junto al cliente (`03. RENDERS\VERTICAL\<video>\previas\`); en D solo lo de Outlier. Nunca piso una previa: cada una con nombre nuevo.
- [regla] No exporto finales ni mando nada al cliente sin tu pedido.

**Proceso (orden de Ger)**
1. Revisar material (audio, color, objetivo) · 2. Carpetas desde `00_NOMBRE DE TU PROYECTO` · 3. Secuencia 1080x1920, 23,976 fps, 48 kHz · 4. Encuadre (4K a escala 50) y recorte · 5. Voz con `Mejora Audio` (picos -6 a -3) · 6. Color solo si hace falta · 7. Narrativa sonora · 8. Música · 9. Subtítulos · 10. Montaje · 11. Efectos · 12. Animar textos · 13. Diseño sonoro.

**Voz y sincronía**
- [regla] No pisar el wav de voz de un proyecto ya armado (se desincroniza); medir la sincronía contra el audio de cámara antes de cada previa.

**Recursos y licencias**
- [regla] Música solo la que elegís vos (proponer 2-3 de `Libres para ads`); sin licencia solo si la elegís, avisando el riesgo, y queda anotada en el catálogo. Nada de atajos de licencia.
- [regla] Freepik/Magnific gasta tus créditos: preguntar antes. Descargas solo con permiso. No instalo nada ni toco tus presets (.prfpset).
- [regla] Nunca presentar mujeres de stock o de otro cliente como ganadoras reales.

**Receta de pantallas** (definida con Ger, aprobada por Fran el 22-12): la de "Pantallas del Diseñador" en `outlier-edicion-09-textos-y-motion`, pasos 1 a 8. Mapa de escenas y mapa de pantallas que coincidan, pedido al diseñador, Ger aprueba la imagen quieta, animar con sus presets y su suavizado, textos editables con sus patrones, viñeta y grano propios, números dentro de márgenes, sonido por objeto, y al cliente solo el render.

**Antes de cada previa (controles comunes)**
- Cortes contra la toma entera y retranscripción de cada corte.
- Pistas revisadas: voz, música y SFX presentes y en su nivel (`_herramientas\niveles-sfx.py` = 0 fuera de regla).
- Bordes: `_herramientas\bordes.py` = 0 tramos en los 4 lados.
- Cuadro de cada patrón sin textos encimados; nada fuera de la zona segura; ninguna cara tapada.
- -14 LUFS, pico < -1 dB (se arregla en el máster).
- Hoja de capturas con cada borrador, y la ruta completa del archivo.

## 9. Receta de pantallas (Ger, 22-12-2026; vale en todos los clientes)
Fuentes: `Memoria de edicion\formacion\pantallas-investigar-el-concepto.md` y `formacion\ger\11-pantallas-medidor-y-prensa.md`. Ger: "que siempre busque esa receta y tenga en cuenta esas referencias que pase".

**Dónde va una pantalla**
- [regla] **En entrevistas, pantallas solo donde no hablen los entrevistados (Ger, 28-12-2026: "en los proximos videos si es una entrevista hay que poner nomas en donde no esten hablando los entrevistados").** Mientras el entrevistado habla se lo ve a él, con zooms suaves y subtítulos que destacan solo lo importante. En el mapa de escenas se marca quién habla en cada tramo antes de proponer pantallas. Contexto: Ger hizo sacar las pantallas de VHT 24 y las dos de VHT 25 (tarjeta $4,500 y cerebro en la jaula).
- [regla] Recorrer la transcripción y marcar las oraciones con una **palabra clave fácil de representar**; recién ahí proponer ("si veo oraciones con palabras clave que puedo representar facilmente"). Sin palabra clave clara no hay pantalla: no forzar metáforas ("no me suena a palabra clave").
- [regla] Si la palabra clave ya es un objeto, se muestra ese objeto y nada más, entero y centrado, a lo sumo con un acompañante del mismo tema desenfocado (comida chatarra: "no tiene sentido el cerebro ahi").
- La propuesta lleva: segundo, frase, palabra clave, qué se ve y qué referencias se usaron.

**Investigar el concepto antes de diseñar**
- [regla] Qué dice de verdad la frase (idea de fondo y emoción); si es técnico, entenderlo en fuentes confiables.
- [regla] Muchas referencias visuales variadas (~20 imágenes, ≥5 medios distintos, concepto/contrario/sensación, español e inglés, ≤3 del mismo sitio). En las búsquedas solo palabras del concepto, nunca nombres de clientes ni partes del guion.
- 6 ideas por caminos distintos (objeto, persona, contraste, escala, proceso, prueba/dato); descartar lo literal, lo repetido, lo que no se entiende en un segundo y lo que no se anima PNG por PNG. Mostrar 3 a Ger en palabras, con una recomendada; se diseña recién con su elección.

**Composición: las 15 que eligió Ger**
- [regla] En toda pantalla, mirar antes las 15 de `D:\Outlier\Referencias pantallas`: **01, 02, 09, 11, 17, 18, 19, 41, 43, 46, 47, 48, 49, 60 y F4**, y decir cuáles se usaron. La receta se mantiene; cambian objeto, color y composición para que no salgan iguales.
- Lectura del agente de las 15: manda el objeto (realista, grande, con volumen), muchas veces cortado por el borde; profundidad con una pieza nítida y otra borrosa y sombra larga; dos familias de fondo (clara con sombra de ventana o grilla, o negra con grano); **un solo color fuerte**; texto protagonista (clave grande y pesada, chica fina, a veces una itálica encimada); pocos detalles finos.
- Modelos aprobados ("representan muy bien la receta"): el **medidor de presión** y la **prensa sobre el cerebro** (Pablo R1, `Trabajos\_zona de trabajo\Pablo - R1\pantallas estres`).

**Personas**
- [regla] Ilustradas, no reales ("no me gusta tanto que sean personas reales"): estilo noir en blanco y negro, luz lateral fuerte, gesto contenido, medio cuerpo, una figura por PNG transparente. Modelo: `D:\Outlier\Referencias pantallas\estilo que pidio Ger`. Figuras con presencia ("no farmea aura"), nunca stock sonriendo de frente.

**Que se pueda animar PNG por PNG**
- [regla] Piezas rígidas, cada una en su PNG completo, de 2 a 4 además de fondo y texto, separadas entre sí ("va a animar png por png"). Nada de humo, fuego, agua, telas, sogas, cadenas ni objetos apilados sobre la persona. Prueba: una línea por pieza diciendo qué se mueve y cómo.

**Quién hace qué**
- [regla] El diseñador entrega la pantalla quieta en PNG separados; Ger aprueba la imagen quieta antes de animar. El editor hace cambios a rojo, cambios del objeto, transiciones, curvas y sonido, **con dirección de Ger**: se le propone antes.

**Cómo la animó Ger (medidor y prensa)**
- Transición: `Zoom out clean Ger` en capa de ajuste arriba de todo (escala 130,9→105,7 en 52 cuadros, desenfoque 2→0, lente -45→0) más `RGB + NOISE` en la misma capa ("queda muy clean"). Ojo: agranda al principio, el primer texto arranca más abajo.
- Textos: frase en bloques cortos alternando chico y grande, cada uno con su palabra y entradas opuestas (ej.: "y eso sabemos" 60 SLIDE RIGHT · "que genera" Bold 125,7 · "muchísimo" 60 SLIDE LEFT · "estrés" Garamond Italic 212). Una línea chica larga no va: patrón de 3 encajado. Regulares chicas ("muy grande los textos en regular" con 72). Sombra paralela también en fondo claro. Textos siempre editables, nunca PNG. (En VHT, Poppins en vez de SF Pro y Garamond.)
- La palabra clave puede cambiar la imagen (capa roja 70 % con sacudón, objeto que se tiñe de rojo), **solo propuesto y con OK de Ger**.
- Fondo y objeto: textura de papel al 20 % en fondo claro; el objeto también entra (Slide up CLEAN de 25 cuadros con desenfoque VR 50→0).
- Sonido: uno por texto que entra (Hi-Tech 72 / 07_Whoosh) y un golpe cuando la imagen reacciona, con los niveles de la regla de decibeles.

## 10. Cerrado con VH 24
- [regla] **Subtítulos bajo pantallas (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** si se escucha una pregunta mientras hay una pantalla, esa pregunta también lleva subtítulo.

## 11. Cerrado con VHT 22 y VHT 25
Ger cerró VHT 22 y VHT 25 el 23-12-2026: "lo vi perfecto, exportalo nomas" y "perfecto guarda estos cambios y anotalos como regla".
- [regla] **Pantallas centradas (Ger, previa 1 de VHT 22 y 25, 23-12-2026: "centralo bien en pantalla", "hay que centrar al medio porque queda desproporcionado a los costados", "hay que centrar los textos sin que tapen los objetos"):** el objeto y el bloque de textos van en el medio exacto del cuadro (x 540), medidos por lo que se ve (la tinta) en el último cuadro, y el texto nunca tapa al objeto. Vale también para las preguntas y para las fotos. Las fichas del diseñador traen el centro en 495: correr todo +45 px (`_herramientas\centrar-pantallas.py`).
- [regla] **Número en cifra y calce al lado del palito (Ger, VHT 22, 23-12-2026: "en vez de cinco pone 5 y vas a ver que va a encajar mejor despues del palito de la P a la derecha"):** en la línea chica de abajo el número va en cifra ("para 5 personas", "o 5 líderes"). Si la clave tiene una cola (p, g, q, j), la línea arranca justo a su derecha, a 12 px de las letras, y después se vuelve a centrar el bloque entero. En ese video el "cinco" de la línea de arriba quedó en letras y Ger lo aprobó así.
- [regla] Los textos y preguntas de pantalla llevan los mismos 12 px de hueco y el mismo centrado que el resto.
- [regla] **Control de montos:** `previa.ps1` corre `_herramientas\montos.py` y se frena si a un monto le falta su sonido de dinero a 3 cuadros o menos. Eso confirma que el sonido está; que se escuche se mide aparte, en el exportado.
- [video] Exportación final usada en VHT 22, 24 y 25: Match Source - High bitrate, 1080x1920, 23,976, audio a -14 LUFS con pico menor a -1, comparada con la previa aprobada. Va en la carpeta del video, no en `previas`.

## 12. Encaje de textos (Ger, 23-12-2026)
Ger pidió que sea regla ubicar los textos para que encajen bien entre sí, porque "eso veo que cuesta mucho todavia" (23-12-2026). Las medidas salen de los patrones que Ger aprobó o corrigió a mano (VHT 18, 22, 24 y 25), en cuadro de 1080x1920.
- [regla] **Antes de ubicar cualquier texto, mirar la hoja `Memoria de edicion\lecciones\clientes\virtual-hero\encaje-de-textos-aprobado.jpg`** y elegir a cuál de sus casos se parece.
- [regla] **Hueco:** 12 px (9 a 14) contra las letras que la línea chica tiene justo debajo o arriba, no contra la letra más alta de la clave. Una tilde que queda al costado no cuenta ("700 MIL DÓLARES").
- [regla] **Línea chica arriba:** arranca con el borde izquierdo de la clave (hasta 20 px de diferencia). Si mide el 75 % del ancho de la clave o más, va centrada sobre ella.
- [regla] **Línea chica abajo:** si la clave tiene un palito (p, g, q, j), entra en el hueco a su derecha ("para 5 personas" al lado de la P de "espacios"). Si no tiene, va corrida a la derecha ("que tienes acá"), con el borde izquierdo de la clave ("en comisiones") o centrada si es ancha. No se sale del ancho de la clave, salvo que sea más ancha y vaya centrada.
- [regla] **El bloque entero** se centra al final: en pantallas, en x 540 exacto; con la persona, cerca del medio (en lo aprobado, de 520 a 575). Nunca tapa caras ni objetos.
- [regla] **Si no encaja,** se cambia el texto (número en cifra, línea más corta), no el hueco.
- [regla] **Control de encaje:** `previa.ps1` corre `_herramientas\encaje.py`, que mide cada patrón, se frena si el hueco está mal y arma una hoja "- encaje.jpg" con todos. Los que marca MIRAR se comparan uno por uno con `encaje-de-textos-aprobado.jpg` antes de mostrar la previa, y los que no siguen la regla se corrigen o se le avisan a Ger. En las pantallas el hueco se mira a ojo en esa hoja.
