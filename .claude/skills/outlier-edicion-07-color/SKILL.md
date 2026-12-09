---
name: outlier-edicion-07-color
description: Paso 7 de la edición: corregir color. Exposición, contraste, saturación y LUT del inventario según el estilo. Usar cuando haya que corregir o unificar el color.
---

# Corregir color

> Paso 7 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: color` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Imagen pareja y con el look de la marca.

## Cómo
1. Mirá fotogramas de cada fuente (bruto y B-roll): exposición, balance (piel natural), si es LOG o plano.
2. Si es LOG de Sony u otra cámara, usá la LUT de conversión del inventario (`recursos/luts`) primero.
3. Look: elegí una LUT creativa del inventario acorde al cliente (ficha y referencias); si no hay criterio, mejor
   sutil que exagerado.
4. Ajustes finos en `color`: `brillo` (-0,1 a 0,1), `contraste` (0,9 a 1,15), `saturacion` (0,9 a 1,2).
5. Verificá con `ver_fotogramas` del borrador que la piel no quede naranja ni gris.

## En el plan
`color` (lut con ruta completa, brillo, contraste, saturacion). En Premiere, Ger afina con Lumetri.
