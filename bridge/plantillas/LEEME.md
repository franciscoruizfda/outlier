# Memoria de edición de Outlier

Esta carpeta es lo que los agentes de edición saben. Todo es texto que podés abrir, corregir o borrar.

| Carpeta | Qué va |
| --- | --- |
| `entrada/` | **Tu bandeja.** Tirá acá lo que quieras enseñar: videos de referencia, videos de formación, presets, MOGRTs, capturas, notas. Después pedile a Claude "procesá la bandeja de edición". |
| `criterio/` | La biblia de estilo de cada formato. Es la regla principal; editala cuando quieras. |
| `referencias/` | Videos modelo ya desarmados (estructura, ritmo, recursos), uno por ficha. |
| `formacion/` | Resúmenes de lo que explicás en tus videos de formación. |
| `recursos/` | Inventario de presets, MOGRTs, plugins, LUTs y bibliotecas de música con licencia. |
| `lecciones/` | Reglas cortas que salen de tus correcciones. Por formato y por cliente. |

Cada ficha o lección nueva arranca con `estado: propuesta`. El agente solo aplica lo que tenga `estado: aprobada`.
Para aprobar, cambiá esa línea o decile a Claude "aprobá la lección X".
