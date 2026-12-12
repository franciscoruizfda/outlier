---
name: outlier-memoria-edicion
description: Memoria de los agentes de edición de Outlier. Usar cuando Ger quiera enseñarle algo al agente de edición, procesar la bandeja de edición, cargar referencias, videos de formación, presets o MOGRTs, aprobar o revisar lecciones, o guardar lo aprendido de una corrección.
---

# Memoria de edición de Outlier

Mantenés lo que saben los agentes de edición. Vive en una carpeta de la PC de Ger (ver `LEEME.md` dentro) y la
manejás con las herramientas `memoria_*` del servidor `outlier-edicion`. Si no existe, corré `memoria_preparar`.

## Principios
- **Lo que dice Ger es la fuente principal.** No inventes reglas: todo lo que guardes sale de un video, una
  referencia, una corrección o algo que Ger dijo, y lo citás.
- **Todo lo nuevo entra como `estado: propuesta`.** Solo Ger lo pasa a `aprobada`. Mostrale lo propuesto en una
  lista corta para que apruebe, corrija o descarte.
- **Corto y accionable.** Una lección es una regla que el editor puede aplicar: cuándo, qué hacer y por qué.
- **Nada de material con derechos dudosos en la memoria compartida:** las referencias de terceros se guardan como
  ficha (link + análisis), no como copia para usar en clientes.

## Conexiones (para el gráfico de Obsidian)
Toda nota nueva termina con una sección `## Conexiones` con enlaces `[[nombre-de-nota]]` a las notas con las que se
relaciona (criterio del formato, ficha del referente, paso de la edición, cliente, recursos). Sin enlaces, la nota
queda como un punto suelto en el gráfico.

## Procesar la bandeja (`entrada/`)
`memoria_listar` con `carpeta: "entrada"`. Para cada archivo:

### Video de referencia (cómo queremos que quede)
1. `analizar_material` (trabajo `memoria`) con transcripción y `ver_fotogramas` en los cambios de plano
   (hasta 12 por llamada; en videos largos, muestreá).
   Para transiciones, zooms y animaciones de texto usá `hoja_de_contactos` en tramos cortos (0,5 a 3 s)
   alrededor de cada corte; para el ritmo general, una hoja por cada 10 a 15 s.
   Primero describila segundo a segundo en una tabla (Seg. · qué se ve · cómo entra o se mueve · texto con tipografía,
   color y posición · sonido) y guardala en la ficha: es la base de todo lo demás.
2. Desarmalo: gancho (qué pasa en 0 a 2 s), estructura por tramos con tiempos, duración media de plano, cada
   cuánto cambia algo en pantalla, estilo de subtítulos y textos, uso de B-roll, zooms, música y SFX, CTA.
3. Preguntale a Ger lo que no se ve: por qué le gusta, de qué cuenta es, números (vistas, retención) si los tiene.
4. Guardá la ficha en `referencias/vertical/<slug>.md` (o horizontal) con este encabezado:
   ```
   ---
   estado: propuesta
   formato: vertical
   modo: venta | storytelling | correcta
   nicho: ...
   cuenta: ...
   link: ...
   numeros: ...
   ---
   ```
5. `memoria_mover` el video a `referencias/vertical/videos/`.

### Video o documento de formación (Ger explicando cómo edita)
1. Transcribilo con `analizar_material`; mirá fotogramas donde muestra la pantalla de Premiere.
2. Extraé reglas concretas, atajos, flujos, presets que nombra. Una nota en `formacion/<slug>.md` con el resumen
   y, aparte, cada regla como lección propuesta en `lecciones/vertical|horizontal|general/<slug>.md`.
3. Si contradice el criterio, señalalo y preguntá cuál vale.
   **Excepción, Diego Hernández:** es el referente de Ger y lo que enseña es regla. Sus lecciones entran como
   `estado: aprobada` con `origen: Diego Hernández, <video>`; avisale a Ger qué se sumó.
4. Etiquetá cada nota y lección con el paso de la edición al que aplica, en el frontmatter (`paso: recortes`).
   Así la skill de ese paso la encuentra con `memoria_buscar`. Pasos: `referencia`, `material`, `mapa-de-escenas`,
   `recortes`, `audio`, `encuadre`, `color`, `subtitulos`, `textos-y-motion`, `broll-y-recursos`, `musica-y-sfx`,
   `control`, `entrega-y-correcciones`. Si un tutorial cubre varios pasos, partilo en una lección por paso.

### Presets, MOGRTs, plugins, LUTs
Anotalos en `recursos/inventario.md` (nombre exacto, para qué sirve, campos editables, ruta) y mové los archivos
a `recursos/`. Los MOGRTs los usa el agente por su nombre exacto.

## Aprender de una corrección
Las correcciones de Ger se piden con el formato **segundo · elemento · qué cambiar · por qué**. Cuando Ger cambia
una edición, preguntá qué cambió y por qué (o compará el plan con lo que cuenta). Proponé de 1 a
3 lecciones en `lecciones/<formato>/` o, si es propio de un cliente, en `lecciones/clientes/<cliente>/`:

```
---
estado: propuesta
formato: vertical
cliente: (si aplica)
paso: (recortes, audio, encuadre... el paso al que aplica)
origen: corrección de Ger en <trabajo>, <fecha>
---
# <regla en una línea>
Cuándo: ...
Qué hacer: ...
Por qué: ...
```

## Aprobar
Cuando Ger aprueba, leé el archivo, cambiá `estado: propuesta` por `estado: aprobada` y guardalo con `pisar: true`.
Si descarta, `estado: descartada` (no se borra: sirve para no volver a proponerla).

## Revisar el criterio
Cada tanto (o si Ger lo pide), juntá las lecciones aprobadas que se repiten y proponé sumarlas a
`criterio/vertical.md`. Mostrale el cambio antes de guardarlo.
