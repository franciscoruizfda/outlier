---
name: outlier-edicion-12-control
description: Paso 12 de la edición: control de calidad antes de mostrarle a Ger. Controles fijos, rúbrica y hoja de capturas. Usar después de renderizar un borrador.
---

# Control

> Paso 12 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: control` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Que a Ger le llegue algo que ya pasó todos los controles.

## Cómo
1. `analizar_material` del `borrador.mp4` (con transcripción: confirma que se entiende y la sonoridad).
2. `hoja_de_contactos` de los primeros 3 s y de cada cambio de tramo, con `zona` igual al `destino` del plan (lo
   rojo es lo que tapa la interfaz: ningún texto ni cara clave ahí); `ver_fotogramas` en momentos puntuales.
3. **Controles que no se negocian** de [rubrica.md](../outlier-edicion-vertical/rubrica.md): si falla uno, corregí
   el paso que corresponde, volvé a renderizar y revisá de nuevo. **Si una captura está mal, el video está mal.**
4. Sonido: revisá que no haya silencios muertos y que la voz se entienda por encima de la música. Pedile a Ger
   que escuche el export en auriculares, parlante y celular antes de entregar (fuente: Diego Hernández, `formacion/referentes-diego-hernandez-edicion.md`).
4b. **Test de imagen sola y audio solo:** el video se tiene que entender mirando las capturas sin sonido (textos
   y pruebas visuales alcanzan) y escuchando la transcripción sin imagen (la voz cuenta la idea completa). Si
   alguno falla, anotá qué falta (fuente: Víctor Heras, mentoría con su editor Iván, aprobado por Ger).
5. Puntuá con la rúbrica. Si algo queda debajo de 4, corregí (máximo 2 vueltas; después mostrale a Ger qué falta).
6. Hoja final de 6 cuadros (`columnas: 3, filas: 2`) de todo el video para mandarle a Ger.

- **Anuncios de Instagram:** revisá que no haya texto en la franja de abajo, donde va el botón.

## Sale
Puntaje, hoja de 6 cuadros y la lista de lo que queda para Premiere.

## Repaso obligatorio de las correcciones de Ger

Antes de mostrar un borrador, abrí en la memoria `lecciones/vertical/` (y la ficha del cliente en `lecciones/clientes/`) y repasá la lista de correcciones de Ger punto por punto contra el borrador. Como mínimo, medidos en cuadros reales y no solo en el plan:
- Subtítulos comunes centrados en el cuadro (desvío de pocos píxeles) y, sobre B-roll, en el medio de la toma y sin degradé.
- Ningún zoom aplicado dos veces (`reencuadre.zoom` y `zooms[]` sobre el mismo segmento) y ninguno de golpe.
- Ningún texto, zoom o B-roll que se quede un cuadro de más sobre la toma siguiente: mirá el último cuadro de cada uno y el primero de la toma que sigue.
- La hoja de capturas va en cada entrega.

## Ritmo: nada de tramos largos sin algo en pantalla (pedido de Ger, 13/12)

Ger: "revisá el tema del ritmo y el dinamismo, no dejes mucho sin algo en pantalla". Antes de mostrar un borrador se arma el mapa de la línea de tiempo con los tramos donde no entra nada nuevo (cambio de plano, B-roll, pantalla, zoom, patrón o ícono). En el desarrollo de su R22 casi siempre entra algo antes de los 2,25 s: ese es el techo de trabajo (propuesta, medido en un solo video suyo; falta su confirmación). Los tramos más largos se llenan con lo que corresponda a lo que se dice: cambio de escala entre cortes, zoom, patrón en la palabra clave, ícono chico o B-roll corto, sin tapar la voz ni el CTA. En Pablo R1 había 7 huecos, el peor de 4,7 s, y quedaron en 2,1 s como máximo. La tabla de huecos, antes y después, va con las capturas.

## Lista cerrada antes de mostrar (correcciones de Ger, 22/12: Dariana V9 a V11, VHT 17 y 18)

Casi todas estas reglas ya estaban escritas en otros pasos y se mostraron borradores sin cumplirlas. Se comprueban sobre lo que quedó en la secuencia, no sobre lo planeado, y se anota el dato medido de cada una. Si una falla, el borrador no se muestra.

1. **Cortes:** cada final comparado con el medio segundo que sigue en la toma; ninguna palabra cortada.
2. **Sincronía:** voz contra audio de cámara, tramo por tramo.
3. **Pistas presentes:** voz, música y efectos están en la línea de tiempo, activados y se escuchan. La música termina con la imagen.
4. **Textos:** ninguno encimado, las partes del patrón nunca juntas, entradas opuestas, "nuevo fade" en todos, cero `TR FADE OUT`, subtítulos a la altura de los patrones.
5. **Íconos y fichas:** dentro del margen seguro, nunca pegados al borde de arriba (nada por encima de y 250 en 1080x1920). Ger: "si no entra muy bien atras de la persona ponelos abajo de los texto con medio cm de separacion".
6. **Diseño sonoro:** whoosh en cada zoom, también en los leves, y un sonido para cada objeto que se mueve en una pantalla o animación. La ganancia de cada efecto se lee del proyecto y tiene que ser la de "Niveles que Ger usa siempre" (paso 11): whoosh, slides y pops -4, flashes y campanas -5, clicks -5,5, sonidos literales -7, risers -8, impactos entre -10 y -7; UI y glitch -5, transiciones y texturas -4, graves -8, caja registradora -7, Apple Lock -8, ambientes -18. Sin excepción. "Sonido moderado" es menos sonidos y con motivo, nunca más bajos.
7. **Suavidad del movimiento:** se mira en el video renderizado, no en el tipo de keyframe. En VHT 17 había "0 claves lineales" y Ger las vio "igual de duras". Cada pieza y cada zoom cumple las reglas de "Movimiento suave" del paso 9.
8. **Transiciones:** una o dos por video, bien repartidas, en cambios de idea, con los presets de Ger y con sonido.
9. **Números y textos de pantallas** completos y dentro de los márgenes.
10. **Volumen:** -14 LUFS, picos por debajo de -1 dB, sin cuadros negros.
11. **Bordes:** los cuatro bordes del cuadro medidos en todo el video, buscando filas o columnas negras. Ger vio "un mini borde ahi a la izquierda" en VHT 21. Un zoom, su capa de ajuste o un reencuadre nunca puede dejar la imagen más chica o más corrida que el cuadro. Se corrige en el origen, no tapándolo.
12. **Degradé `black.png` x2** debajo de los subtítulos en los planos de la persona (VH y Dariana; nunca sobre B-roll). `previa.ps1` lo controla y, si falta, no se muestra (VH 24, 23-12).

- **Virtual Hero (VH 24), solo este cliente. Hueco de los patrones (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** 12 px (9 a 14) entre el pie de la línea chica y las letras que tiene justo debajo, colas incluidas, no la letra más alta de la clave. Se mide en el cuadro exportado, como en VHT 18. Un patrón a más de 4 px de los 12 frena la previa.
- **Virtual Hero (VH 24), solo este cliente. Corte a 1 cuadro (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** el clip entra 1 cuadro antes de que arranque la voz y sale 1 cuadro después de que termina, medido en la onda de la toma entera, nunca con los tiempos de Whisper. En Virtual Hero reemplaza las colas de 2 a 9 cuadros.

## Virtual Hero (VHT 22 y 25), solo este cliente: pantallas y montos (Ger, 23-12-2026)
- [regla] **Control de montos:** `previa.ps1` corre `_herramientas\montos.py` y se frena si a un monto le falta su sonido de dinero a 3 cuadros o menos. Eso confirma que el sonido está; que se escuche se mide aparte, en el exportado.
- [regla] En cada pantalla, medir en el último cuadro que el objeto y el bloque de textos estén centrados en x 540 y que ningún texto tape al objeto.

## Virtual Hero, solo este cliente: control de encaje (Ger, 23-12-2026)
- [regla] **Control de encaje:** `previa.ps1` corre `_herramientas\encaje.py`, que mide cada patrón, se frena si el hueco está mal y arma una hoja "- encaje.jpg" con todos. Los que marca MIRAR se comparan uno por uno con `encaje-de-textos-aprobado.jpg` antes de mostrar la previa, y los que no siguen la regla se corrigen o se le avisan a Ger. En las pantallas el hueco se mira a ojo en esa hoja.
