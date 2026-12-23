---
name: estilo-dariana
description: Estilo de edición de Ger para la clienta Dariana (vendedora digital; verticales 1080x1920 de historias, entrevistas y eventos, con B-rolls). Usar antes de editar, corregir o revisar cualquier video de Dariana y antes de cada previa. No mezclar con el estilo de Virtual Hero ni de otros clientes. Incluye también las reglas de edición del agente que valen para todo.
---

# Estilo Dariana

Armado el 23-12-2026 desde la memoria de edición y el hilo de trabajo. Ger lo revisó y aprobó el 23-12 ("esta todo bien").

Este estilo es parte de un todo (Ger, 23-12): se aplica **junto con las reglas generales de edición**, nunca solo. Antes de editar se leen `outlier-edicion-vertical` (con sus pasos `outlier-edicion-01-referencia` a `outlier-edicion-13-entrega-y-correcciones`), `outlier-memoria-edicion` y, en la PC de Ger, `D:\Outlier\Memoria de edicion\lecciones\clientes\reglas-para-todos-los-clientes.md`. Este archivo suma lo propio del cliente; lo general (cortes, audio, decibeles, suavizado, bordes, control antes de mostrar, licencias, disco E) sigue valiendo igual.

Marcas: **[regla]** dicha o confirmada por Ger · **[video]** vale para ese video · **[propuesta]** del agente, sin OK de Ger (no aplicar sin preguntar).
Fuentes: `Memoria de edicion\lecciones\clientes\dariana.md`, `reglas-para-todos-los-clientes.md`, `lecciones\vertical\dariana-v4-cierre.md`, `correcciones-de-ger-diciembre-2026.md`.

## 0. Quién es y antes de tocar nada
- Dariana es vendedora digital: trabaja por comisión y gana muy bien; sus videos muestran esa vida y reclutan mujeres. Nunca presentar a mujeres de stock o de Virtual Hero como ganadoras reales.
- [regla] Paso a paso, consultando antes. Copia "- efectos", nunca el original. Una secuencia OUTLIER por trabajo. Si Ger guardó su versión, rearmo sobre ella (comparo antes).
- Proyectos: `E:\CLIENTES\DARIANA\00_NOMBRE DE TU PROYECTO\02. PROYECTOS\PREMIERE PRO\` (V9-V11 en `V9, V10, V11\`). Previas en `…\03. RENDERS\VERTICAL\` (disco E).

## 1. Cortes
- [regla] Ninguna palabra comida: cada corte entra un cuadro antes de la voz y sale después de que la voz baja al ruido de fondo; nunca al ras. Medir el nivel en cada entrada y salida (ventanas de 40 ms), no solo leer Whisper. Ger (V11): "en el segundo 00:00:34:16 quiere decir resultados y se le corta la palabra a la mitad extendelo 0,50 segundos [...] el agente no esta respetando las reglas de corte". V8: "500 millones en el 2027" se cortaba, +0,3 s. No cerrar pegado a la última palabra.
- [regla] En eventos con público, cruzar el nivel con la transcripción (aplausos, otras voces).
- [regla] El nombre es **Johana**, con h (Whisper pone "Joana": corregir siempre).

## 2. Textos
- [regla] Tipografía: principal **SF Pro Display Regular o Medium**, y después **Apple Garamond en Italic** (17-12: "recorda tipografia principal sf pro display en regular o medium y despues apple garamond"; "esta bien que este asi en italic").
- [regla] Patrón de Ger: línea chica SF Pro con `SLIDE LEFT` (pista 7), palabra grande Garamond con `SLIDE RIGHT` (pista 8), los dos con su **`nuevo fade`**. Nunca `TR - Fade Out` (la plantilla de V2 lo traía: revisar los presets al copiar textos de otro proyecto).
- [regla] Nunca un texto encima de otro y nunca aparecen juntos: primero una palabra y después la otra, **con entradas opuestas** (V11: "nunca tiene que aver un texto super puesto arriba de otro y los patrones de texto nunca tienen que aparecer juntos siempre es primerio una palabra y despues otra siempre en animaciones opuesta").
- [regla] Lo que corrigió Ger en V11 (22-12): si la palabra grande tiene dos palabras, va en dos clips (pista 8 y 9, ~10 cuadros de diferencia: "generando"→"ingresos", "clientes"→"calificados"), nunca partida en dos renglones sobre la chica. La grande entra 6 a 20 cuadros después de la chica; a veces la chica termina justo cuando entra la grande. Achicar con Movimiento del vector, no con Transformar.
- [regla] Cada frase dicha lleva su texto (Ger agregó los que faltaban en V11).
- [regla] Entrevistas con gente sentada y parada: subtítulos y patrones a la altura del pecho de cada persona, con aire bajo la barbilla, ajustados por toma; ni tapando caras ni muy abajo (V1: "estan muy abajos pero que no les lleguen a tocar la cara"; V9: nunca abajo).
- [regla] Los subtítulos van a la misma altura que los patrones del video, nunca más abajo (V9: "los subtitulos estan muy abajo en todo el video"; estaban al 73 % del alto con los patrones al 60-65 %).
- [regla] Textos sobre B-roll: siempre centrados en el cuadro (0,5/0,5) ("deja como regla que los textos en los broll siempre esten centrados", V2).
- [regla] Sin comas ni puntos; bloques ≤20 caracteres, ≤2,5 s, siguiendo el habla. `TR - Drop Shadow` sobre sus subtítulos; `black.png` x2 solo sobre la persona. Sin Black Pro Mist ni RGB + Noise (V4).
- [regla] Pantallas: textos editables clonados del patrón de Ger (V10), nunca PNG; solo las fotos son imagen. Color del texto en los 3 últimos bytes del dato del Texto (crema de Ger F4E7A7). Script `DARIANA - V10/scripts/pantalla-textos.py`.
- [regla] Pantallas con la estética de Dariana (V10: "recorda manteniendo la estetica de dariana"). Ger aprueba la imagen quieta antes de animar; números y textos completos dentro de los márgenes. Si las diseña el diseñador de pantallas (Freepik/Magnific), al cliente se le entrega solo el video renderizado.

## 3. B-roll
- [regla] **MotionPulse - Stutter Impact** en sus B-rolls (no el Slow Shutter: "slutter impact era, mala mia"). Como lo dejó Ger en V2: Ajuste alfa; Desenfoque direccional (ángulo 90, cantidad 35, aberración cromática 80, borde 2); Ruido 20; Transformar con escala 110→100 y obturación 360. Lumetri aparte.
- [regla] Exposición **-1** en sus B-rolls (solo Dariana). [video] V8: en 0, porque eran tomas de noche.
- [regla] **Nunca repetir un B-roll** (la jeep salía 3 veces en V4). Contar las tomas antes de armar; si no alcanzan, pedirlas al principio.
- [regla] Con Stutter, no dejar la toma debajo del B-roll: se transparenta en los bordes (V8).
- [regla] Crudos de Virtual Hero: se pueden usar porque trabajan asociadas ("Mientras se vean las chicas, ya está"), **solo en el video en que Ger lo pida** (V11 sí, V10 no). Prefiere tomas de charla casual, no "hablando a cámara".
- [propuesta] Stutter sobre video real: Sombras y Negros en 0. Si algo importante del B-roll queda detrás del texto, agrandarlo y correrlo.

## 4. Zooms y animación
- [regla] Zooms suaves como en VHT, leves. Formato entrevista: "poco que hacer", zooms leves, patrones de 2 líneas como V4 y sonido básico (17-12).
- [regla] **Suavizar animaciones**: primera clave suavizar salida, última suavizar entrada con el bracito arrastrado a la izquierda en el gráfico de velocidad; dos claves por movimiento; movimientos largos (entradas ~19-20 cuadros). La última clave llega a **velocidad 0 con el bracito al 100 %** en todo lo que se mueve: Posición, Escala, Rotación y transiciones (corrección de Ger del 23-12 en VH 24: con 0,244 los zooms frenaban de golpe). Lo mirado en V11: Transformar con obturación 360 en las entradas.
- [regla] Borde negro: `_herramientas\bordes.py` con 0 tramos antes de cada previa.

## 5. Sonido (regla de decibeles, sin excepción, 22-12)
- [regla] "Sonido moderado" = no llenar todo de sonidos, cada uno con su porqué; nunca más bajo. Clicks solo de vez en cuando.
- [regla] Ganancia de clip: whoosh **-4** · slide **-4** · pop **-4** · campana **-5** · flash **-5** · click **-5,5** (80 %) · literales **-7** · ambientes **-18** · UI/beeps/glitch **-5** · transiciones/zip **-4** · texturas **-4** · graves (bass drop, rumble, braams) **-8** · caja registradora **-7** · Apple Lock **-8** · white noise **-15** · impacto **-10 a -7** · riser **-8** · música -24 a -26. (Descartado: "whoosh 4 dB más bajo en las pausas".)
- [regla] Whooshes **suaves de por sí**, al número de la tabla (-4): si uno suena fuerte, se cambia por otro más suave del pack. Si Ger baja alguno a mano, esa baja se respeta (VH 24, 23-12).
- [regla] Whoosh en cada cambio de persona en entrevistas (V1).
- [regla] Voz: si se pasa por Adobe Podcast, vuelve atrasada (V8: 47 ms): medir y corregir antes de acoplar; después Mejora Audio con solo Mastering en 20.
- [regla] Si regenero el wav de voz de un proyecto ya armado, se desincroniza: guardarlo con otro nombre o reubicar los "in"; medir la sincronía contra el audio de cámara antes de la previa (V9 previa 2: hasta 7 cuadros).
- [regla] Música: la pone o elige Ger. Si se acorta la secuencia, recortar la música al final de la imagen con fundido de 1,5 s. Usadas: Ever Changing (V2, elegida por Ger), G Eazy Type de Arulo (V8, Libres para ads). V1 sin música.
- [regla] -14 LUFS, pico < -1; si se pasa, en el máster. `niveles-sfx.py` con 0 fuera de regla antes de cada previa.

## 6. Videos hechos
- [video] V1 (entrevistas, 1:37): plantilla de V4 con SF Pro Display Medium, 8 patrones de 2 líneas, whoosh por persona, click suave por patrón, sin música.
- [video] V2 (Johana y su hija Victoria, 1:23): 6 B-rolls con Stutter y Lumetri -1, textos centrados, música de Ger.
- [video] V4: TR - Drop Shadow, slides en patrones de 2 líneas, black png x2, Stutter, zooms suaves. Cerrado con "perfecto exportalo".
- [video] V8 (gala de los 50 millones, 24 s): segunda toma + CTA "Comenta la palabra RETO"; fondo del salón bajado con Adobe Podcast.
- [video] V9 (entrevistas), V10 (con pantalla), V11 (B-roll de VH; Ger corrigió fades, solapes y acortó las tomas de las chicas).

## 7. Checklist antes de cada previa
1. Cortes medidos (entrada y salida), Johana con h.
2. Cada patrón: SF Pro + Garamond Italic, entradas opuestas, `nuevo fade`, ninguno encimado ni partido en dos renglones.
3. Subtítulos al pecho en personas, a la altura de los patrones, centrados en B-roll.
4. B-rolls: Stutter, exposición -1, ninguno repetido, sin toma debajo.
5. Animaciones suavizadas; `bordes.py` = 0.
6. `niveles-sfx.py` = 0; voz sincronizada; música recortada con fundido; -14 LUFS.
7. **`black.png` x2** sobre los planos de la persona (no sobre B-roll). Es control obligatorio de `previa.ps1`: si falta, la previa no se muestra.
8. Hoja de capturas con la previa, en disco E.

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
