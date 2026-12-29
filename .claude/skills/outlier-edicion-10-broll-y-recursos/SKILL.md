---
name: outlier-edicion-10-broll-y-recursos
description: Paso 10 de la edición: B-roll, overlays y transiciones del inventario. Usar cuando haya que ilustrar lo que se dice o sumar recursos visuales.
---

# B-roll y recursos

> Paso 10 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: broll-y-recursos` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Que cada recurso visual ilustre lo que se dice en ese momento o marque un cambio, nunca de relleno.

## Cómo
1. **El B-roll apoya la idea sin ser literal:** nada de stock obvio ("estaba cansado" → alguien bostezando).
   Mejor una metáfora visual o una **prueba en pantalla** (captura, foto, dato) de cada afirmación. La imagen no
   compite con el mensaje (fuente: Diego Hernández, `formacion/referentes-diego-hernandez-edicion.md`).
   **Regla de Ger: depende de la narrativa.** Si la pieza cuenta una historia (storytelling, narrativa a
   desarrollar), usá **metáforas** que enriquezcan la historia. Si no hay narrativa (venta directa, pieza
   correcta), usá algo que tenga que ver con la idea sin ser literal, o una prueba o un dato.
   Antes de cada toma preguntate: ¿se alinea con lo que quiero transmitir acá? Si no tiene un porqué, no va
   (fuente: Diego Hernández, "Ojalá me hubieran enseñado a editar así antes").
   Tres tipos de apoyo: **metáfora** ("sentía que no avanzaba" → alguien en una cinta que no se mueve),
   **informativo** (gráfico o número cuando el dato cuesta seguirlo de oído) y **prueba** ("trabajé con X" → la
   foto; "gané X" → la captura).
2. B-roll: del material del cliente primero; si no alcanza, de `recursos/elementos` (por ejemplo los clips
   verticales) según el inventario. Cada B-roll dura lo que dura la idea (1 a 3 s en venta).
3. **Fondos y pantallas animadas** (de `recursos`: lisos, con textura, tecnológicos u orgánicos) para sostener
   datos y frases clave. Reusalos sin que se note: teñidos con la paleta de la marca, con un efecto y con la
   tipografía del cliente; anotá en `notas` el color y el efecto para Premiere (fuente: Diego Hernández,
   "editar 10x más rápido").
4. Overlays y transiciones (glitch, light leaks, film burn, wipes): solo en cambios de tramo o para enfatizar; anotá
   el nombre exacto del inventario en `broll[].nota` o en `notas` para Premiere.
5. `conAudio: false` salvo que el sonido del B-roll sume.
6. Si falta material para ilustrar una idea, no lo rellenes con cualquier cosa: anotá en `notas` el segundo exacto
   y qué haría falta (por ejemplo "0:12 · falta toma del producto en uso"), para que Ger lo pida al cliente.
7. Revisá con `hoja_de_contactos` que los B-roll no rompan el ritmo ni tapen subtítulos.
- **Ritmo interno:** el dinamismo depende más de cuánto se mueve lo que hay dentro de la toma que de la cantidad de
  cortes. Música rápida con cámara lenta no funciona; un timelapse o una toma rápida da velocidad sin saturar.
- **Entrar y salir del B-roll con J/L:** el sonido del B-roll (si tiene, `conAudio`) puede entrar un poco antes
  que su imagen y la voz seguir sobre la imagen que viene; así el cambio no se siente (fuente: Mr Edit, @mredit510, reel "corte en J y en L"; Ger lo pidió).
- **Dirección del movimiento:** si una toma se mueve de izquierda a derecha, la siguiente sigue igual; de izquierda
  a derecha se siente como avance (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").

### De las formaciones que tomó Ger (Incubadora Edición)
Repertorio para decidir, no receta. Si choca con un tutorial de Ger, manda el de Ger.
- **Primero material del cliente**; el stock va después.
- **Un VFX por clip de B-roll**, no más. En el orden de efectos, Transformar va debajo del VFX.
- **Zoom de entrada:** zoom brusco 125→100 y enseguida un zoom lento. En el hook, 198→100 en unos 24 fotogramas.
  Zooms de énfasis entre 100 y 120.
- **Transición por desenfoque:** 25→0 en unos 15 fotogramas.
- **Textura Off Black + Noise en Superposición:** 19-20 % sobre la persona, 50-60 % sobre B-roll oscuro.
- **Flash:** exposición 2 con desenfoque 25.
- **Enumeración con íconos:** cada ícono entra en el momento en que se nombra.
- **Ráfaga:** unos 6 clips cortos seguidos y uno fuerte para cerrar.
- **Cartel detrás de la cabeza:** Mosaico (unos 190 bloques) + Grid Overlay.
- Recursos del inventario que usan estas clases: Motion Pulse, Saturn's Ring, FINE CUT.
- Anotá cada zoom, desenfoque o VFX en `broll[].nota` o en `notas` con el segundo, para armarlo en Premiere.

- **Datos privados en capturas:** si un B-roll muestra nombres, teléfonos o mensajes de clientes, poné `desenfoque` (0 a 60) en ese B-roll. Para que no se lean usá 30 o más y comprobalo en una captura del borrador. El borrador lo difumina, pero al XML el clip llega nítido y solo marcado "(DESENFOCAR)": para datos de clientes dejá además en el proyecto una copia ya difuminada y usá esa como fuente, así no puede exportarse sin tapar. `espejar: true` voltea un B-roll espejado.

- **Sin degradé sobre el B-roll (Ger):** el `black.png` no va encima de un B-roll, y los textos que caen sobre B-roll van centrados en la toma (ver skill 08).

## En el plan
`broll[]` (fuente, entrada, salida, enLinea, reencuadre, nota).

- **Exposición por B-roll:** `broll[].exposicion` en puntos de Lumetri (por ejemplo `-1`) oscurece esa toma para que el texto blanco se lea encima. Ger lo usó en la captura de WhatsApp de Pablo R1, con el texto en blanco.

## B-roll como lo quiere Ger (correcciones de Pablo R1 v12)

- **Exposición en -0,5** en todos los B-roll (`broll[].exposicion: -0.5`), no en -1.
- **Efecto de bordes** (`broll[].bordes: true`): desenfoque direccional y separación de colores solo a los costados, con el centro limpio, más ruido. Sale de su preset MotionPulse - Stutter Impact_2 (elipse invertida con calado 336, expansión 120 y opacidad 67 %; ángulo 90°, cantidad 35, aberración cromática 80; ruido 20 %). En el borrador es una aproximación; el efecto exacto se pone en Premiere.
- No se usa el efecto de bordes cuando hay que leer lo que se ve: chats, capturas, prueba social.

## Transiciones de Ger leídas en Pablo R22 (Ger aprobó la lectura y pidió aplicarlas: "ponele las transiciones como lo hago yo")

Ficha completa en la memoria: `formacion\ger\10-transiciones-de-ger-pablo-r22.md`. Ger no usa transiciones nativas de Premiere: son capas de ajuste sobre el corte, y cada una lleva su sonido con el pico en el corte.

- **Quemado a blanco:** Niveles, la imagen se quema en los 4 cuadros antes del corte y vuelve en 0,63 s. Con whoosh o golpe (Grand Hit), a veces con flash.
- **Destello con desenfoque:** capa centrada en el corte, 0,33 s por lado: exposición 0 / +3 / 0, desenfoque direccional 0 / 67 / 0, opacidad 0 / 100 / 0, con error cromático. Casi siempre con Shine.
- **Parpadeos de luz:** dos seguidos, Niveles 255 / 170 / 255 en 0,33 s con error digital. Con sonidos de interferencia y riser.
- **Mancha de tinta:** video de tinta a escala 150 con modo de fusión, para pasar de pantalla blanca a oscura o al revés. Con Grand Hit.
- **Entrada de B-roll o pantalla:** escala 131 a 106 en 2,17 s con obturación 360, lente -45 a 0 en 1,48 s, desenfoque 2 a 0 en 0,46 s, error cromático, ruido 10 y temblor suave de posición.
- **Persona en R22:** zoom in 100 a 110 en 1,17 s y zoom out 110 a 100 en 0,92 s.

**Cuándo van:** siempre para entrar a un B-roll o a una pantalla; quemado al abrir un bloque nuevo y destello entre imágenes seguidas. Las vueltas a Pablo van en corte seco con zoom y whoosh. Tinta y parpadeos son puntuales.

**Vuelta a Pablo con transición (prueba, falta que Ger la apruebe):** de vez en cuando, y distinta a los flashes. En la v15 de Pablo R1 se probó un empuje de zoom sin blanco en dos vueltas: la imagen que sale se acerca de 100 a 131 en 12 cuadros con desenfoque de movimiento y los colores apenas separados, Pablo entra con ese arrastre y el whoosh tiene el pico en el corte.

**Cuidados:** el efecto va encima de todo, texto incluido. El zoom de entrada termina en el tamaño aprobado para que los textos no se muevan; no se suma zoom donde ya hay uno; sin curva de lente donde hay que leer (chats). El puente todavía no hace estas transiciones: en la v15 se aplicaron sobre el cuadro terminado con un guion aparte, y la secuencia de Premiere no las lleva.

## Efecto de los B-roll en Premiere (correcciones de Ger, 13/12)

- Cada B-roll lleva una **capa de ajuste con `MotionPulse - Stutter Impact` en una pista por encima de los textos**, para que afecte todo.
- Ger pidió bajarlo porque era exagerado: en Pablo R1 quedó con desenfoque 18 (antes 35) y ruido 15 (antes 50). Falta que confirme esos valores.
- Exposición del B-roll en **-1** (antes -0,5). Si un texto no se lee sobre una captura, se consulta a Ger antes de oscurecer más.

## Presets de movimiento y transiciones de Ger (13/12)

Ficha en la memoria: `formacion\ger\10-presets-de-movimiento-de-ger.md`. Textos: "Slide up CLEAN" (claves y líneas centradas), "SLIDE RIGHT" (chicas de la izquierda), "SLIDE LEFT" (chicas de la derecha), salida con "nuevo fade". Entradas a pantalla o B-roll: "Ger flash Transition 1"; entre dos pantallas o B-rolls seguidos: "Ger flash Transition 2"; cambios de toma de la persona: "wipe flash transition" cada tanto. "MotionPulse - Stutter Impact" queda como variante para algunas entradas, nunca junto con la flash 1. La flash 1 agranda también las letras: revisar que los textos no se salgan del borde al entrar. Este reparto es una propuesta hasta que Ger lo apruebe viendo el video.

## Ajuste de Ger a los B-roll (13/12, reemplaza el -1 anterior)

- Exposición de los B-roll: **-0,5** (probó -1 y volvió a -0,5). Si un texto no se lee, se resuelve con la sombra del texto, no oscureciendo más.
- Máscara del desenfoque direccional (elipse): **calado 336, opacidad 87 %, expansión 367, invertida, modo Agregar**.

## No repetir B-rolls (corrección de Ger, Dariana V4, 13/12)

- En un mismo video nunca se repite la misma toma de B-roll. En Dariana V4 la jeep apareció 3 veces y Ger lo marcó.
- Antes de armar, contá cuántas tomas distintas pide cada tema (por ejemplo, tres menciones de la jeep piden tres tomas distintas). Si no alcanzan, pedíselas a Ger al principio, no después de la previa.
- Si el material está en la nube del cliente (iCloud, Drive), la sesión la inicia Ger. Mirá solo la carpeta de los B-rolls, pasale la lista con lo que pesa y bajá con su OK. Lo más rápido suele ser que Ger baje los videos a Descargas.
- Exposición de los B-rolls: -0,5 por defecto. Algunos clientes van con otro valor, como Dariana con -1. Está anotado en la memoria de cada cliente.

## B-roll de personas sin voz (corrección de Ger, Dariana V11, 22/12)

En una secuencia de personas con música sola, no van tomas donde se nota que la persona le está hablando a la cámara: sin su voz, no aportan. Van tomas casuales, charlando o trabajando. Si no hay suficientes buenas, la secuencia se acorta en vez de rellenar.

## B-roll de Virtual Hero en videos de Dariana (corrección de Ger, Dariana V10, 22/12)

Que Dariana y Virtual Hero trabajen asociados no habilita a usar ese material siempre. Cuando Ger lo autoriza para un video, vale solo para ese video (acá era el V11, porque faltaban tomas de chicas). En los demás se usa lo que hay en la carpeta del video, y si falta B-roll se le pide a Ger. Los B-rolls de Dariana entran con su preset "MotionPulse - Stutter Impact".
