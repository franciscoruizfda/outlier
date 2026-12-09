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
1. Con los tiempos por palabra, cada segmento empieza ~0,05 s antes de la primera palabra y termina ~0,1 s después
   de la última. Nunca cortes en medio de una palabra.
2. Sacá silencios de más de 0,3 s, muletillas y respiraciones audibles, salvo que una pausa sea buscada (en
   storytelling, anotala).
3. Tomas repetidas: usá la elegida en el paso 2.
4. Orden: el del mapa de escenas (el gancho puede venir de más adelante del bruto).
5. Revisá que la duración total quede cerca de `duracionObjetivo`.

## En el plan
`segmentos[]` (id, fuente, entrada, salida, nota), `estructura[]`, `duracionObjetivo`.
