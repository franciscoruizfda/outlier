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
