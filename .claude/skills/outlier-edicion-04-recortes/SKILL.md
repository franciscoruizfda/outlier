---
name: outlier-edicion-04-recortes
description: Paso 4 de la edición: recortes. Sacar silencios, muletillas, respiraciones y tomas repetidas, y armar los segmentos con ritmo. Usar cuando haya que cortar el material.
---

# Recortes

> Paso 4 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: recortes` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Una pista principal sin aire muerto, con el ritmo del modo.

## Cómo
1. **Margen de Ger:** cada segmento empieza **un fotograma antes** de que arranque la voz (≈0,042 s a 23,976 fps)
   y termina un poco después de que termina, **nunca al ras**. Nunca cortes en medio de una palabra (fuente:
   tutorial de Ger "Recorte de silencios").
2. Sacá silencios de más de 0,3 s y muletillas. **Las respiraciones casi siempre se quitan**, salvo que una pausa
   sea buscada (en storytelling, anotala). En Premiere Ger lo hace con D (avanzar) y X (borrar).
3. Tomas repetidas: usá la elegida en el paso 2.
4. Orden: el del mapa de escenas (el gancho puede venir de más adelante del bruto).
5. **Clips sacados de un video largo (podcast, entrevista, vivo):** no publiques el fragmento tal cual, armalo.
   Buscá un problema que se discuta (no "momentos buenos") y armá dos bloques: **problema** (gancho con un problema
   que el público no sabe que tiene + por qué pasa) y **solución** (la salida + CTA opcional, por ejemplo ver el
   episodio completo). Reordená para que lo más persuasivo vaya primero, aunque en el original esté al final, y
   revisá que se entienda sin haber visto el resto. Fuente: guía "Clips virales para podcasts" (Universidad de
   Edición), que se apoya en los niveles de conciencia de Eugene Schwartz.
6. **Ritmo de corte:** con voz, el tempo son las palabras o las frases: cortá por palabra o por frase, no al azar.
   En los tramos con música (montajes, intros sin voz), cortá en múltiplos del beat (1, 2, 4 u 8 cortes por beat,
   o 1 cada 2 o cada 4) y acelerá a medida que sube la curva dramática. Si hay voz y música, combiná los dos
   (fuente: Diego Hernández, "Ojalá me hubieran enseñado a editar así antes").
7. Cada corte de voz lleva un crossfade de audio corto (2 a 4 cuadros) para que no se escuche (fuente: Diego Hernández, "Cómo editar un video de YouTube + Storytelling").
7b. **Cortes en J y en L:** no cortes audio e imagen en el mismo punto. El cerebro sigue el sonido: si el audio
   no salta, nadie nota el corte. **L** = cambia la imagen y el audio anterior sigue un momento (`corteAudio`
   positivo). **J** = el audio de lo que viene entra antes que su imagen (`corteAudio` negativo). Con 0,3 a 0,5 s
   alcanza. Usalos en cambios de cámara o de toma dentro de la misma idea, en entrevistas y podcasts, y para
   anticipar la frase que viene (J) o dejar respirar una que pega (L). En cortes secos buscados (ráfagas, gancho)
   no van (fuente: Mr Edit, @mredit510, reel "corte en J y en L"; Ger lo pidió).
8. Revisá que la duración total quede cerca de `duracionObjetivo`.

## En el plan
`segmentos[]` (id, fuente, entrada, salida, `corteAudio` para J/L con el segmento anterior, nota), `estructura[]`, `duracionObjetivo`.

## Revisar cada corte palabra por palabra (corrección de Ger, VHT 3, 14/12)

- Después de cortar, se transcribe de nuevo el audio cortado y se revisa cada corte contra las palabras. Ninguna frase puede quedar comida al principio ni al final de un segmento. En VHT 3, 9 de 17 cortes comían la cola de la frase ("lo veo más adelante", "déjame pensarlo") y Ger tuvo que marcarlo.
- Al alargar un corte se agregan solo los cuadros justos (2 a 9) y se corre todo lo que viene después, para que subtítulos, carteles, zooms y sonidos no se desfasen.
- Antes de mostrar una previa, revisá este punto. No lo dejes para que lo encuentre Ger.
- **Medir el nivel en cada corte (corrección de Ger, Dariana V11, 22/12):** la transcripción sola no alcanza, porque completa palabras que en realidad quedaron cortadas ("resultados" a los 34,6 s). En el cuadro de entrada y en el de salida de cada segmento se mide el audio: si la voz todavía suena, el corte está mal y se alarga. Es obligatorio antes de mostrar cualquier previa; con un solo corte que falle, no se muestra.
- **Escuchar qué sigue después del corte (corrección de Ger, VHT 18, 22/12):** "se corta "por llamada" y dice por llama". El control del nivel había dado bien. Un nivel bajo justo en el corte no prueba que la palabra terminó, porque dentro de una palabra también hay bajones, y la transcripción de la previa completa la sílaba que falta. Por eso el final de cada tramo se compara con la toma entera: se mira al menos medio segundo después del corte, se ubica dónde la voz cae de verdad al ruido de fondo y se corta 2 o 3 cuadros después. Si en ese medio segundo vuelve a sonar voz, hay que saber si es la misma palabra o la siguiente.

- **Virtual Hero (VH 24), solo este cliente. Corte a 1 cuadro (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** el clip entra 1 cuadro antes de que arranque la voz y sale 1 cuadro después de que termina, medido en la onda de la toma entera, nunca con los tiempos de Whisper. En Virtual Hero reemplaza las colas de 2 a 9 cuadros.
