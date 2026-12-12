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
0. **Solo si hace falta** (como Ger): si el material se ve bien, no se corrige.
2. Si es LOG, usá la LUT específica de log del inventario (`recursos/luts`, hay unas 4) y **después ajustala a
   criterio**: nunca dejes la LUT sola, suele saturar de más (fuente: Ger, proceso de edición, `proceso-de-ger.md`).
3. **Color con intención:** el color no es casual. Partí del concepto de la marca (qué tiene que transmitir) y
   de su identidad visual si la tiene: cálido o frío, y una paleta que respetan títulos, fondos, overlays,
   gráficos y transiciones, para que el cliente se reconozca en el scroll (fuente: Diego Hernández, "3 reglas del
   cine"). Elegí la LUT creativa del inventario acorde a eso; si no hay criterio, mejor sutil que exagerado.
4. Ajustes finos en `color`: `brillo` (-0,1 a 0,1), `contraste` (0,9 a 1,15), `saturacion` (0,9 a 1,2).
5. Verificá con `ver_fotogramas` del borrador que la piel no quede naranja ni gris.

- **Método de corrección básica (formación Incubadora Edición, material no log):** en Lumetri, Automático primero y
  después ajuste a mano de saturación (hasta unos 115, tope 130), contraste, resaltados, blancos y negros. Los números
  cambian con cada clip; lo que se repite es el orden. La clase corrige todos los videos, pero Ger corrige solo si
  hace falta: manda lo de Ger. No cubre material log (los LUTs de log siguen pendientes de Ger).

## En el plan
`color` (lut con ruta completa, brillo, contraste, saturacion). En Premiere, Ger afina con Lumetri.
