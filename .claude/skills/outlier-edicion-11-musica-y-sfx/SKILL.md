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
   **Cómo la arma Ger, como guía general y no como receta:** Ger edita esto por instinto, así que su tutorial
   marca los rasgos generales, no pasos fijos. La base para decidir qué tiene que sentir el público en cada tramo
   es lo de Diego (arriba y en su ficha); lo de Ger muestra cómo lo baja a Premiere: tramos marcados por tono (él
   usa un color de etiqueta por tramo, por ejemplo marrón para problema y melancólico, verde para solución y
   enérgico), un tema por mood elegido por BPM y frecuencias, y el cambio de tema en un punto fuerte del tema
   que sirva para transicionar (un riser, un golpe), con fundido. Cuántos cambios hay lo decide la pieza (en el
   reel de Pablo hubo varios; puede llegar a 7). En el plan: `estructura[]` con un tramo por mood, `musica[]` con
   un tema por tramo y en `notas` cómo se pasa de uno a otro (fuente: tutorial de Ger "Narrativa sonora"; Ger
   pidió tomarlo como guía general, junto con lo de Diego).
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
     De esa lista elegí 2 o 3 por estética para proponerle a Ger (él elige) y escuchá el tramo; si te gusta uno con choque alto, anotá en `notas`
     el EQ de medios para Premiere. La tonalidad sirve solo con `confianza` de 0,6 o más.
   - **Drops:** `momentos` dice en qué segundo del tema sube fuerte la energía. Recortá la música para que ese
     segundo caiga justo donde arranca la solución en el video.
   - **Risers y frases:** `risers` marca las subidas del propio tema (`desde` → `hasta`; `hasta` es el golpe,
     con un margen de un tiempo) y `finesDeFrase` los cierres de frase de 4 compases estimados. Son los puntos
     para cambiar de tema o cortar la música: confirmalos escuchando y poné el cambio en el tiempo fuerte.
   - Música por tramo: el cambio o el drop cae justo cuando arranca la solución.
1b. **Formatos naturales sin música:** entrevista en la calle, selfie o charla a cámara ("yapping") pueden ir sin
   música cuando Ger, Fran o el cliente lo piden o la pieza lo requiere; el sonido es la voz y el ambiente real (fuente: Víctor Heras, mentoría con su editor Iván; OK de Ger y Fran).
2. **Licencias:** la música la elige siempre Ger: le proponés 2 o 3 con licencia (de `Libres para ads`). Tema sin licencia → solo si Ger elige esa pieza, avisándole del riesgo de reclamo; decide pieza por pieza y
   queda anotado en la entrega (`licencia: "sin licencia, elegido por Ger"`).
3. Niveles de referencia: voz -6 a -12 dB, música -18 a -25 dB (`volumenDb`), ambientes de fondo -18 dB (Ger, 23/12). Los
   efectos van con "Niveles que Ger usa siempre", más abajo; si la voz se calla, la música puede subir. En vertical suele alcanzar una pista con su subida en la solución. Anotá en `notas`
   que en Premiere la música lleve EQ bajando los medios para que no pise la voz.
4. Cortes de música en el beat cuando cambia el tramo.
5. SFX solo con función: riser anticipa, impacto da tensión, whoosh da movimiento o paso del tiempo, bass drop
   pausa o baja el ritmo, el sonido de lo que se ve da inmersión. El diseño sonoro también da ritmo: pone acentos
   donde la música no los tiene. Uno por elemento que entra (texto, zoom, transición), de `recursos/sfx`; menos es más. En los movimientos
   importantes, en capas: grave + medio + agudo.
5b. **Sonido de una pantalla animada:** riser antes, impacto + whoosh en el corte de entrada, whoosh grave cuando
   entra el ícono y teclas con el texto (fuente: formación que tomó Ger, Incubadora Edición del Instituto Código Negro; si choca con un tutorial de Ger, manda el de Ger).
6. **Silencio:** cortar la música rompe la monotonía y devuelve la atención; usalo para resaltar una frase o
   anticipar una explosión (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
6c. **Sonido que anticipa (J):** el ambiente o el SFX de la escena siguiente entra 0,3 a 0,5 s antes de su
   imagen, y el de la escena anterior puede quedar un momento (L) (fuente: Mr Edit, @mredit510, reel "corte en J y en L"; Ger lo pidió).
7. **Cambio de tema (transiciones de música).** Riser y whoosh debajo del paso de un bloque a otro es la base
   (fuente: Diego Hernández, "Cómo editar un video de YouTube + Storytelling"). Elegí la transición según el caso
   y anotá en `notas` cuál y por qué:
   1. **En el riser del tema (la de Ger):** el tema A sube solo (riser, redoble, build: `risers` del análisis) y
      el B entra en el golpe, con fundido corto. Si A no tiene subida, sumá un riser de `recursos/sfx`.
   2. **Corte seco en el beat:** A termina al cierre de una frase (4 u 8 compases, `finesDeFrase`), B arranca en
      su primer tiempo, con 2 a 4 cuadros de fundido para que no haga clic y junto con un corte de imagen. Es la
      que va cuando los tonos chocan o el salto de energía es grande.
   3. **Crossfade de 1 o 2 compases** (2 a 4 s a 120 BPM), de potencia constante, con el centro en un tiempo
      fuerte y sacándole graves al que sale para que no se embarre. Solo en partes tranquilas o ambientales;
      en un estribillo con ritmo suena a error.
   4. **Silencio:** cortar todo medio segundo o un tiempo y que B entre de golpe (romper la monotonía y explotar).
   5. **Dejar colgando:** A queda con un solo elemento (la voz o un golpe) uno o dos tiempos antes de que entre B.
   6. **Cola invertida:** la cola de A, o un platillo, dado vuelta y terminando justo en el primer tiempo de B.
      Corta y baja: se tiene que sentir más que escuchar. En Premiere: Velocidad/duración > Invertir.
   7. **Radio lejana:** B entra con pasa altos (suena lejos) y el filtro se abre hasta quedar normal justo en
      su beat; o A se va "bajo el agua" con pasa bajos mientras entra B.
   8. **Whoosh o impacto** para tapar la unión cuando ninguna de las anteriores funciona.
   9. **Drone por debajo:** un pad o ambiente que cruza el cambio y sostiene el clima entre los dos temas.
   10. **Debajo de la voz:** el cambio se hace mientras se habla, con la música baja, así nadie lo nota.
   **Para que encajen:** tempo a pocos BPM (o mitad o doble; estirar unos pocos % no se nota, más sí). Para
   crossfade, tono igual, relativo (Do mayor y La menor) o vecino en el círculo de quintas (Do y Sol); con tonos
   lejanos, solo corte seco, silencio o golpe. La energía sube por escalones: un salto grande necesita un motivo
   en la imagen o un corte seco. Un tiempo dura unos 1440 ÷ BPM cuadros a 23,976 fps (12 a 120 BPM, 18 a 80);
   medí los fundidos en tiempos, no a ojo. Nivel del tema nuevo: el de su tramo, y se acompaña con la voz, no
   se deja fijo (fuentes: Epidemic Sound, EverySong, MusicRadar, Point Blank, No Film School, Derek Lieu, Muvora;
   Ger lo aprobó).
8. **Espacio y atención** (fuente: Diego Hernández, "Cómo editar tus videos como película"):
   - Reverb o EQ en la voz para simular el lugar (sala hueca, detrás de una pared); paneo para ubicar los sonidos
     en la escena; los ambientes construyen dónde estamos aunque nadie los registre.
   - Atención selectiva natural: si se habla del entorno, sonidos de afuera; si se habla de algo interno (miedo,
     motivación), respiración y latidos. Los sonidos que todos reconocen (una notificación) funcionan, pero poco.
   - Frecuencias y emoción: graves (20-500 Hz) dan tensión y alerta, medios relajan, agudos resaltan detalles y
     animaciones. Un grave de unos 60 Hz en los huecos sostiene la alerta.
   - Memoria colectiva: sonidos que casi todos asocian a una emoción o un recuerdo, para momentos fuertes.
9. Un ambiente de fondo bajo (room tone o textura) ayuda a tapar los cortes de la voz.

### Diseño sonoro de las formaciones que tomó Ger
Complementa lo de Ger y lo de Diego; no lo reemplaza. Sigue como guía, no como receta.
- **Un sonido por movimiento.** Si en pantalla no se mueve nada, puede no haber sonido.
- **Mezcla general de partida:** diálogo -6 a -12 dB
  (hasta -3 en redes), música -18 a -25, ambientes de fondo -18 (Ger, 23/12). Efectos: mandan los niveles de Ger.
- **Si la voz calla,** la música o el ambiente puede subir hasta unos -6 dB y volver a bajar cuando vuelve la voz.
- **Click por palabra:** un fotograma antes de que aparezca la palabra.
- **El riser se corta en el impacto,** no sigue después. Frase fuerte: riser antes y hit en la palabra.
- **Drone** para sostener tensión en un tramo.
- **Cambio a mood oscuro:** bajar el tono 5 o 6 semitonos, reverb, drone y riser.
- **Subida de velocidad:** 120 / 140 / 160 %. Parpadeo: sonido de cámara a velocidad 200.
- **Corte con eco:** reverb "Gran salón" y volumen a silencio en 7 fotogramas.
- **Voz:** estas clases usan pasa altos de 105-121 Hz; Ger usa los valores de su tutorial (paso 5). Manda Ger.

- **Punto de entrada del tema:** `musica[].inicioTema` es el segundo del tema desde donde empieza a sonar; usalo en vez de recortar una copia. En el XML la música y los SFX con archivo salen como clips (música en A2, SFX desde A3) con su `volumenDb`.

## En el plan
`musica[]` (tema, link, licencia, archivo, desde, hasta, volumenDb), `sfx[]` (descripcion, enLinea, archivo).

## Diseño sonoro que Ger pidió rehacer (Pablo R1 v12)

La primera versión no le sirvió: pidió rehacerlo usando lo que ya enseñó. Lo que se aplicó, como guía general y no como receta:
- El golpe fuerte de la música cae donde empieza la solución, no al principio.
- Silencio antes del giro y en las preguntas ("¿por qué?").
- Los efectos nombran lo que se ve (teclado, reloj, papeles, latido, notificaciones) y cada pantalla o patrón nuevo tiene su sonido.
- Voz siempre arriba (en esa mezcla: voz -16,7 LUFS, efectos -25,7, música -30,3; final -14 LUFS).
- Con cada borrador va una tabla de sonido: segundo, qué suena, por qué y a qué volumen. El agente no puede escuchar: decirlo y pedirle a Ger los segundos que molesten.

**Ger escuchó esa mezcla y dijo que el diseño sonoro "está flojo" (13/12). No usarla como modelo.** Va a pasar un video suyo de Pablo solo con sonido y voz: el modelo sale de medir ese video (qué suena, cuándo entra respecto de la palabra o el corte, cuánto dura, volumen contra la voz, silencios).

## Modelo de sonido de Ger: Pablo R22 (Ger escuchó la v13 hecha con este modelo y dijo "está bien", con los niveles de abajo)

Medido en su video de voz y efectos, el mismo corte con música y su proyecto de Premiere. La ficha completa está en la memoria: `formacion\ger\13-modelo-de-sonido-pablo-r22.md`. Hasta que Ger diga que está bien leído, se usa como guía y no como regla.

- **Click en cada línea de texto animada** (89 de 91), en el cuadro exacto en que entra el texto. Los subtítulos comunes no llevan sonido (0 de 43). Click a velocidad 0,8, 0,125 s, -2 dB, con un poco de reverb.
- **Pocos archivos, muy repetidos:** 153 efectos en 98 s con 17 archivos. Click, whoosh y Apple Lock son el 80 %. No buscar un sonido distinto para cada momento.
- **Whoosh en zooms y cambios de plano:** empieza en el corte, -4 dB, pico a 0,36 s.
- **El pico cae en el corte:** risers, brillos, flashes y golpes graves se adelantan lo que tarda su pico (shine 0,33 a 0,41 s; flash 0,17; riser 0,55; boom 1,0; flashback riser 1,8). En los cambios fuertes van en capas: riser, flash y golpe.
- **Densidad:** de 13 a 24 efectos cada 10 s, más cargado en el gancho, y baja al final.
- **Niveles:** voz cerca de -16 LUFS, efectos unos 5 dB debajo de la voz, música unos 18 dB debajo de la voz y sin automatizar.
- **Sin silencios** y casi sin sonidos literales (en R22 solo un perro y un shopping).
- En R22 Ger cambia de tema entre gancho, desarrollo y cierre. Los temas los elige él, uno por uno.

Lo que estuvo flojo en la v12 de Pablo R1, para no repetirlo: 65 efectos con 38 archivos distintos, efectos 9 dB debajo de la voz, música demasiado alta (13,5 dB debajo), silencios y muchos sonidos literales.

### Niveles que Ger usa siempre (regla, 13/12; reforzada el 22/12: "se tienen que cumplir a rajatabla sin exepcion")

En VHT 17, 18 y 21 el agente bajó de más los efectos (un whoosh a -12). Estos números no se bajan por "sonido moderado", por el ruido del lugar ni para compensar la mezcla: si algo tapa la voz, se cambia el archivo o el momento, o se le pregunta a Ger. "Moderado" es poner menos sonidos y con motivo, no ponerlos más bajos. Antes de cada previa se lee la ganancia de cada efecto en el proyecto guardado y, si uno está fuera de su número, no se muestra.

Son ganancias de clip, como las pone en Premiere:
- **Whoosh:** -4 dB (Ger, 22/12: "en -4 el woosh"). Se eligen whooshes suaves de por sí: si uno suena fuerte a -4, se cambia por otro más suave del pack, no se baja el número (VH 24, 23-12: Ger bajó a mano a -11 unos que sonaban fuertes; se cambiaron por suaves a -4; Ger lo confirmó como regla el 23-12). Si Ger baja alguno a mano, esa baja se respeta y se le informa.
- **Slides:** -4 dB, porque llevan whoosh (Ger, 22/12).
- **Pops:** -4 dB (Ger, 22/12).
- **Campanas:** -5 dB (Ger, 22/12).
- **Impactos:** entre -10 y -7 dB (Ger, 22/12).
- **Clicks:** al 80 % de velocidad y unos 3 dB más abajo que en la v13 de Pablo R1 (-5,5 dB de ganancia de clip).
- **Risers:** -8 dB.
- **Flashes:** -5 dB.
- **Sonidos literales** (alguien escribiendo, reloj, papeles, golpe de puerta): -7 dB.
- **Ambientes** (viento, ciudad, agua, atmósferas): **-18 dB** (Ger, 23/12; antes figuraban junto a los literales en -7).
- **UI, beeps y glitch:** -5 dB (Ger, 23/12).
- **Transiciones, acercamientos y zips:** -4 dB (Ger, 23/12).
- **Graves** (bass drop, rumble, braams): -8 dB (Ger, 23/12).
- **Texturas** (crujidos, roces, sacudones): -4 dB (Ger, 23/12).
- **Caja registradora y contadores:** -7 dB (Ger, 23/12).
- **Apple Lock:** -8 dB (Ger, 23/12).
- **Por carpeta (Ger, 23/12: "si tomalos"):** lo que está en las carpetas Whoosh, Hits y Risers toma el número de su carpeta aunque el nombre no lo diga (whoosh -4, impacto -10 a -7, riser -8).
- **White Noise** (estática, "shhh" parejo): -15 dB (Ger, 23/12). Si un sonido no entra en ningún grupo, se le pregunta a Ger antes de usarlo.

## Variar el sonido de las transiciones (corrección de Ger, 13/12)

En la prueba anterior se repitieron siempre los mismos sonidos. Regla: **no repetir la misma mezcla en cada transición**. Se varía el archivo y también el tratamiento:

- Combinar distinto (riser + golpe, whoosh + flash, shine solo), sin usar la misma pareja dos veces seguidas.
- **Desfasador de tono en -5** sobre algún riser o flash.
- **Reverberación de estudio, ajuste "Gran salón"**, en alguno.
- **Jugar con la velocidad** del sonido (más lento o más rápido), además del 80 % fijo de los clicks.

Los niveles fijos de Ger no cambian (clicks 3 dB abajo, risers -8, flashes -5, literales -7, ambientes -18) y el pico sigue cayendo en el corte. Control antes de entregar: listar qué sonido y qué tratamiento lleva cada transición y confirmar que no hay dos seguidas iguales.

## Clicks de texto: de vez en cuando (corrección de Ger, 13/12)

Corrige la lectura anterior de "un click en cada línea animada". Ger: los clicks que resaltan textos están bien, pero **no van en todos, solo de vez en cuando**, porque si no molestan. Van en las claves más fuertes y en los remates, sin dos pegados y sin un patrón mecánico (orientativo: uno cada tres o cuatro textos). Los subtítulos comunes siguen sin click.

## Cada sonido tiene un porqué (corrección de Ger, 19/12)

Todo lo que se pone en la edición tiene que tener un porqué. Cada sonido acompaña algo que pasa en pantalla, desde que entra el elemento hasta el sonido: whoosh en el zoom o la transición (Ger siempre pone whooshes en los zooms), pop o brillo en el ícono que aparece, sonido en cada flash. No se ponen sonidos sueltos, fuertes y de la nada, ni solo para mantener el dinamismo, aunque el proyecto de referencia (Pablo) tenga muchos.

Si en un momento no pasa nada o no está claro qué poner, el video respira un poco sin sonido. Tampoco se dejan tramos muy largos sin nada, porque se siente pesado. Control antes de mostrarle a Ger: recorrer cada sonido y nombrar qué lo justifica en pantalla, y cada flash o zoom y confirmar que tiene su sonido. Lo que no tiene porqué se saca.

## Virtual Hero (VHT 25), solo este cliente: montos con sonido de dinero (Ger, 23-12-2026)
- [regla] **Montos con sonido de dinero (Ger, previa 2 de VHT 25, 23-12-2026: "si le pusiste sonido de dinero a los montos no se llegan a escuchar, cuando dice 4500 o 5000 no se escucha nada"):** cada monto en pantalla lleva caja registradora (-7) o moneda (-4) que entra con el número, variando entre montos seguidos. Se eligen archivos con pegada de origen; nunca Coin Drop Clink (casi no se oye) ni un pop. Si no se escucha se cambia el archivo, no el número. Se mide en el video exportado que sobresalga de la voz. Los pone `_herramientas\dinero.mjs`.
