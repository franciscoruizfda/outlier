---
name: outlier-edicion-09-textos-y-motion
description: Paso 9 de la edición: patrones de texto y motion graphics. Ganchos, palabras clave, call outs y títulos con MOGRTs del inventario o motion a medida en HyperFrames con fondo transparente. Usar cuando haya que armar textos en pantalla o animaciones.
---

# Patrones de texto y motion

> Paso 9 de la edición vertical de Outlier. Lo usa `outlier-edicion-vertical`; también se puede pedir solo
> ("hacé solo los recortes de este video").
>
> **Primero, cómo lo hace Ger:** `memoria_buscar` con texto `paso: textos-y-motion` y leé las notas de formación y lecciones
> aprobadas que aparezcan. Lo que diga Ger manda sobre esta base. Si no hay nada todavía, usá esta base y anotá en
> `notas` del plan qué decidiste, para que Ger lo corrija.

## Objetivo
Textos que refuerzan lo que se dice, en el momento justo, con movimiento profesional.

## Cómo
1. Por cada texto o pantalla del mapa de escenas, elegí el camino como lo hace Ger:
   - **Premiere (la gran mayoría):** pantallas, textos y gráficos que Ger arma en Premiere con sus MOGRTs, presets
     y la forma que enseña en sus tutoriales. Van en `textos[]` con `mogrt` y, si hace falta, una marca que explique
     cómo armarla. Es la opción por defecto.
   - **After Effects (solo animación compleja):** cámara 3D, profundidad, tracking o algo que en Premiere no se
     puede. No lo armás vos: dejalo como marca en Premiere con la descripción para que Ger lo haga en After, y
     anotalo en `notas`.
   - **HyperFrames (motion a medida que hace el agente):** cuando no hay MOGRT que sirva y no hace falta After
     (dato animado, gráfico, gancho especial). Sale con fondo transparente y Ger lo puede retocar.
1b. **Kit del cliente:** buscá `lecciones/clientes/<cliente>/kit-de-textos.md`. Si existe, usá esos MOGRTs,
   tipografías, colores y animaciones: el estilo tiene que ser el mismo en todas sus piezas. Si es la primera
   pieza del cliente, al terminar proponé ese archivo (estado `propuesta`) con lo que usaste, para que Ger lo
   apruebe y quede como base (fuente: Diego Hernández, "editar 10x más rápido").
2. Cada texto entra **con su palabra** (±0,1 s, usá los tiempos de la transcripción) y sale antes de tapar lo
   siguiente.
3. Estilos simples en el plan (`textos[]` con `estilo`: gancho, enfasis, cta, titulo, dato) y `mogrt` con el nombre
   exacto del inventario.
4. Motion a medida:
   - Usá la skill de HyperFrames (y `motion-designer` para curvas y tiempos, si está instalada) para crear la composición en
     `D:\Outlier\HyperFrames\<trabajo>-<id>`, 1080x1920, 30 fps, **html y body con `background: transparent`**.
   - Lo grande entra lento y lo chico rápido; nada de fundidos genéricos; nada quieto más de 2 s.
   - `render_motion` → MOV ProRes 4444 (Premiere) y WebM con alfa (borrador). Pasale siempre `fps` con los del video (por ejemplo `24000/1001`; sin eso sale a 30) y, si una composición sirve para varias piezas, `variables` con los valores de cada una. Analizá el MOV con
     `analizar_material` (`transcribir: false`) y cargalo en `motion[]` del plan.
3b. **Efectos de texto de Ger (los únicos, con todo montado;** tutorial "Patrones de Texto"):
   - **TR - Drop Shadow x2** en todo el texto.
   - **"RGB + NOISE"** (FINE CUT Signature Pack: ruido 10 % + error cromático de VR) en todo el texto.
   - **Glow en dos fases solo en la clave:** duplicala dos veces (3 capas); "Black Pro Mist Effect" en la de
     arriba y "Black Pro Mist Effect - 20" en la segunda. En el plan, `glow: true` (viene así).
   Presets en `recursos/presets/texto` y `recursos/mogrt`.
3c. **Animación de textos de Ger** (tutorial "Animaciones de texto", `formacion/ger/12-animaciones-de-texto`):
   - **SLIDE LEFT** (entra de derecha a izquierda, ~215 px en 1,17 s, fundido y desenfoque 20 → 1 en 0,25 s) y
     **SLIDE RIGHT** (de izquierda a derecha, ~130 px en 0,77 s, fundido y desenfoque en 0,17 s), con Bézier.
     **Alternalas por línea** (left, right, left… o right, left, right): `animacion: "alternada"`.
   - Si ya hubo muchas alternadas, **Slide up CLEAN** al bloque entero (~140 px en 0,47 s, fundido 0,23 s,
     desenfoque 50 → 0 en 0,2 s): `animacion: "slide-up-clean"`. A veces **TR - Flicker In/Out**
     (`"flicker"`). Casi nunca SLIDE UP CORTO (es muy rápido).
   - **MOGRT: solo "Apple Text Animation 2"** (`recursos/mogrt/Apple`). Clip más corto = animación más rápida. Si
     se ve gris, efecto Tinta con "Asignar negro a" blanco. Después, Black Pro Mist x2 y RGB + NOISE.
3d. **Pantallas animadas** (`pantallas[]` del plan; se arman en Premiere y el XML lleva la receta en un marcador).
   Los textos de la pantalla van como `patrones[]` en su mismo tramo.
   - **Capas, de abajo a arriba:** fondo → detalle chico → objetos desenfocados de ambiente → protagonista (foto
     o ícono) → textos → capas de ajuste. La textura en video puede ir encima o debajo de las de ajuste.
   - **Clara:** fondo #FDF1DC + Grid Overlay al 10 %; ambiente con saturación 48 y desenfoque 25; foto con Bordes
     CLEAN (30), Drop Shadow x2 y RGB + NOISE.
   - **Oscura:** negro + líneas; ícono con Invertir + Wavy (14/15) + Slide Up Hard Stop; clave en un color tomado
     del fondo (ejemplo #00E0FF); textura en Diferencia al 50 %.
   - **Capas de ajuste:** Off Black + Noise (Diferencia, ruido 18 %); bordes desenfocados (desenfoque direccional
     90°, longitud 12, máscara invertida con calado 555).
   - **Una sola entrada:** suave (zoom out 120 → 100 con el último keyframe después del final del clip, y
     desenfoque gaussiano 25 → 0 en ~0,7 s) o extrema (Extreme Zoom Out: escala 170 → 115 y sigue lento,
     distorsión de lente desde −50). No las dos.
   - **Ícono:** se elige por el sentido de la frase, va encima del texto tapándolo apenas; 3D básico 180° para
     espejarlo. **Anidá antes del glow y antes del Hard Stop** si está rotado o escalado.
   - Hard Stop: dura 0,26 s de fábrica; se estira el 2.º keyframe; obturación 180 a 360. Fondo animado al 120 %.
   - **Desde una referencia:** desarmá el frame en piezas y decidí por cada una de dónde sale: `recursos`,
     Premiere o IA (a la IA se le pide 3D, PNG, fondo 100 % transparente). Para clientes se adapta la estructura
     de la referencia, no se copia el frame ni se usa su material.
   - **Profundidad:** desenfoque gaussiano por distancia: 4 a 5 en los objetos de las esquinas, 1 en el de
     adelante, 0 en el centro. **Viñeta** (Lumetri en capa de ajuste): cantidad −5, punto medio 46, redondez
     100, calado 57. Off Black + Noise con ruido 18 % y opacidad 80 %.
   - **Texto de ambiente:** chico y fino (ejemplo Montserrat Thin, espaciado −70), del tema, no está para
     leerse y no lleva información necesaria; uno puede quedar detrás del protagonista.
   - **Entradas:** cada objeto entra desde su lado con Hard Stop (obturación 360, segundo keyframe al final) y
     un movimiento justifica otro (la mano baja y toca la estrella). Ícono: Transformar, rotación 180° → 0 suavizada.
   - **Orden:** animar el original y recién después duplicar para el glow (los dos Black Pro Mist van en modo
     Pantalla); Wavy antes de Transformar. Teñir a la paleta (opcional): Night Vision Effect V1, "Asociar
     blanco a" el color del título, nivel 50 %.
   - Anotá en `nota` de la pantalla el origen de cada pieza, el desenfoque y desde dónde entra cada objeto.
   - El objeto de ambiente y la textura son a elección: tomá de `recursos` algo que combine con el tema.
   - Presets en `recursos/presets/premiere/Presets_S.prfpset` y capas en el proyecto maestro de Fine Cut.
   (fuente: formación que tomó Ger, Incubadora Edición del Instituto Código Negro; si choca con un tutorial de Ger, manda el de Ger).
4b. **Peso visual:** una sola cosa domina el cuadro. Con la persona en cámara, el texto va a la altura del pecho, a la misma altura que los subtítulos y nunca abajo (regla de Ger, paso 8); en pantallas sin persona se equilibra con el objeto; usá los tercios y dejá aire en los bordes, siempre dentro de la zona útil (fuente: Diego Hernández, "7 errores que aprendí tras editar +1,000 videos").
5. Nada tapa la cara en el momento clave ni el CTA, y todo texto va dentro de la zona segura del `destino`
   (motion de HyperFrames incluido: diseñalo dentro de la zona útil).

### Animación para anuncios (formación que tomó Ger)
- Pantalla con profundidad: el objeto nítido y debajo una copia desenfocada (3-4). La textura puede ir en Diferencia.
- Transformar va debajo del VFX en el orden de efectos.
- **Anuncios de Instagram:** nada de texto en la franja de abajo, donde va el botón del anuncio.

- **Imágenes fijas como capa:** el degradé `black.png`, un fondo blanco o una franja van en `motion[]` con la imagen (.png) en `archivoWebm`: el borrador la sostiene toda su duración y en el XML sale como clip en V3. No hace falta convertirla a video.

## En el plan
`textos[]`, `patrones[]` (con `animacion`, `glow` y `fusion`, ver paso 8), `pantallas[]` (desde, hasta, estilo,
fondo, detalle, ambiente, protagonista, entrada, textura, nota), `motion[]` (id, descripcion, composicion,
archivoMov, archivoWebm, enLinea, duracion).

## Pantalla con gráfico (regla de Ger, Pablo R1)

En una pantalla con un dibujo o gráfico no va el subtítulo común: va un **patrón con la palabra clave destacada** (por ejemplo "vienen las ganas de la / **hamburguesa**"), con todas las reglas de patrones (clave grande, línea chica en 50, acople, glow). El dibujo no ocupa todo el ancho (la hamburguesa de Pablo quedó en unos 640 px de 1080) y el conjunto dibujo + patrón va centrado en el cuadro a lo ancho y a lo alto, medido en la tinta. Para bajarlo o subirlo usá `patrones[].dy` (px), y para que la clave entre justo cuando se dice, `lineas[].entra` con el segundo exacto: la transcripción a veces agrupa palabras y la adelanta, así que verificá el momento de la palabra antes de fijarlo.
- Si el fondo o el gráfico cortan seco, el patrón lleva `salida: "seca"` para irse en el mismo cuadro que la pantalla y no antes.
- **Íconos antes que 3D (pedido de Ger, 12/12):** en los videos siguientes las pantallas se prueban primero con íconos animados en vez de dibujos 3D, porque el 3D tarda mucho en renderizar. El 3D queda para cuando Ger lo pida. En Pablo R1 dentro de Premiere ya se hicieron así: íconos animados de su carpeta VIRAL ANIMATED ICONS sobre placas que suben desde abajo, como en la referencia de Carlota.

## Fichas de íconos y pantallas blancas (correcciones de Ger, 13/12)

- **Fichas:** cuadrado de esquinas redondeadas de color (violeta, naranja) con textura de grilla (`MotionPulse - Grid Overlay`), borde fino claro e ícono o número blanco de línea. Entran con slide con rotación o solo slide, y cuando son varias van en racimo sobre quien habla. Los íconos salen primero de los packs de Ger. Flaticon gratis pide atribución: solo para pruebas y avisándole, nunca al inventario de clientes.
- **Ícono suelto detrás de la persona (prueba, falta que Ger la apruebe):** más grande, entra desde arriba rotando y queda detrás de la cabeza con un recorte de la persona. Se prueba primero en uno y se mira el borde del pelo en varios cuadros; si no queda limpio, no se entrega.
- **Pantallas en blanco y negro (prueba según su R21, falta que Ger la apruebe como regla):** blanco con viñeta gris y grano, un dibujo negro y el texto negro sin sombra.
- Las pantallas también llevan el efecto de los B-roll (Stutter Impact), con el ruido sutil y el barrido solo en el fondo para que se lean los textos.

## Estética de las pantallas en blanco y negro (4 capturas de Ger, 13/12)

Ger pasó cuatro pantallas como modelo (P1, P2, P14, P15). Ficha completa en la memoria: `formacion\ger\11-pantallas-blanco-y-negro.md`. Lo que tienen en común:

- **Monocromo:** fondo blanco roto o gris claro (nunca blanco puro y plano), o negro. Siempre con **viñeta** en las esquinas y **grano**.
- **Un solo objeto central** (cerebro 3D, ilustración) y el texto repartido **arriba y abajo** del objeto, o debajo de la figura. Conjunto centrado.
- **Elementos que enmarcan en diagonal**, en esquinas opuestas (arriba a la derecha y abajo a la izquierda): manos de grabado con trama, arcos finos con esferas. Entran al cuadro cortados por el borde.
- **Partículas de polvo** flotando, algunas desenfocadas, para dar profundidad. El texto puede quedar apenas detrás de un elemento.
- **Texto en pantalla clara:** gris muy oscuro o negro, sin sombra, con un borde cromático mínimo. Patrón normal: línea chica regular + clave en bold; la palabra de remate en serif itálica (Garamond), acoplada a la chica.
- **Pantalla negra:** ilustración en blanco y negro con trama, figura a contraluz con un halo blanco detrás, y la clave en serif itálica blanca con brillo cálido. Patrón de 3 con su forma de siempre.
- El objeto puede llevar un tinte frío leve (azulado), nada de color pleno.

Se arma con recursos propios o del inventario de Ger, nunca copiando material de terceros.

## Banco de pantallas (30 opciones de Ger, 13/12)

Las pantallas de Ger son un **banco de opciones, no una receta**: para cada frase se elige la que mejor va y se va variando. La hoja numerada está en la memoria: `formacion\ger\ejemplos\pantallas-banco-de-opciones.png`. Tipos:

- **Objeto en esquinas opuestas:** para una idea sola (dinero, tiempo).
- **Protagonista que sube desde abajo** y tapa parte del título: para quién es o cómo se siente.
- **Objeto al centro y texto arriba:** para explicar un concepto.
- **Negra con texto solo:** remate o pausa.
- **Negra con protagonista:** noche o tensión.
- **Póster con un solo color** (círculo o cuadro rojo sobre blanco y negro): idea fuerte.
- **Mucho aire** con una silueta chica.
- **Video en tarjeta:** el B-roll dentro de un celular o un marco.

Se repite: un solo acento de color como mucho, objetos en diagonal, clave grande con la chica pegada. Recursos sueltos: líneas finas que se dibujan, cuadrícula, luz de ventana, palabra gigante en gris de fondo. De los videos de terceros se toma la idea y la composición, nunca sus personajes ni sus fotos. Antes de cambiar una pantalla se le propone a Ger cuál número se usaría.

## Variar las entradas (corrección de Ger, 13/12)

- **Pantallas encadenadas** (como hamburguesa, helado y chocolate en Pablo R1): cada una entra distinto, una de arriba hacia abajo, otra de izquierda a derecha, otra de abajo hacia arriba, para que no se vea copiado. Los patrones de esas pantallas también alternan entre "Slide up CLEAN", "SLIDE LEFT" y "SLIDE RIGHT".
- **Íconos detrás de la persona:** centrados a lo ancho y derechos, asomando parejo por arriba de la cabeza, no corridos a un costado.
- **Figura de una pantalla negra (corrección de Ger, 13/12):** tiene que tener presencia, como su P1: de perfil o tres cuartos, seria, casi en silueta a contraluz, con trama o grano. No sirve una foto de stock sonriendo de frente. Si no hay en sus packs, para una prueba se puede buscar una imagen de licencia libre y anotar la fuente; antes de montarla se le muestran dos opciones.

## Pantallas con dibujo y patrón, y colores por cliente (VHT V1, 13/12)

- **Centrar el bloque:** en una pantalla con dibujo y patrón de texto ("el acto de amor": corazón, manos y patrón), los dos se centran juntos en el cuadro, como un solo bloque. No queda el dibujo arriba y la mitad de abajo vacía. La línea de subtítulos de Ger solo vale cuando la persona está en cámara.
- **Colores de la referencia del cliente:** si Ger pasa una referencia del cliente, se toman sus colores y se mantiene el estilo de íconos y animaciones de Ger. Para virtualhero se usan azul #2F3970 y #31305F de fondo, lima #D4ED5D para lo importante y blanco para el texto, con zooms de 100 a 120. Es un punto de partida, no una regla fija: "depende el enfoque del video". Se propone en el mapa de escenas y Ger lo confirma en cada video.
- **Cantidad de pantallas:** la decide Ger en cada video. En VHT V1 fueron 3 como mucho, con sonido moderado.
- **Logo del cliente:** solo de un archivo que dé Ger, nunca sacado del video de referencia.

## Pantallas del Diseñador (22/12, aprobado por Fran)

- [regla] **En entrevistas, pantallas solo donde no hablen los entrevistados (Ger, 28-12-2026: "en los proximos videos si es una entrevista hay que poner nomas en donde no esten hablando los entrevistados").** Mientras el entrevistado habla se lo ve a él, con zooms suaves y subtítulos que destacan solo lo importante. En el mapa de escenas se marca quién habla en cada tramo antes de proponer pantallas. Contexto: Ger hizo sacar las pantallas de VHT 24 y las dos de VHT 25 (tarjeta $4,500 y cerebro en la jaula).

Ger tuvo la idea y Fran la aprobó: el agente `disenador-de-pantallas` diseña con Freepik/Magnific y edición solo anima. Si el agente no está instalado en esta PC, avisale a Ger.

1. **Pedido:** transcripción con tiempos, cliente, objetivo del video, frases que llevan pantalla y las otras pantallas del video.
   Con el PR 25 también alcanza con pasarle el video o la carpeta del trabajo: devuelve primero `mapa-de-pantallas.md` (contexto, frases propuestas y segundos). **Ger verifica ese mapa antes de que diseñe**, junto con el mapa de escenas del paso 3, para que los dos coincidan. Falta probarlo con un video real.
2. **Devuelve** una carpeta con `00-pantalla-completa.png`, `capas/` (1080 x 1920, ya en su lugar), `enteras/` (piezas sin cortar, para las que entran o salen del cuadro) y `ficha.md`.
3. **Ger aprueba la imagen quieta** antes de animar.
4. Animás según la ficha, con los presets y curvas de Ger. Las capas que terminan en `-PANTALLA` van en modo Pantalla.
5. **Los textos, la viñeta y el grano los ponés vos**, con los patrones de Ger, para que queden editables.
6. Al cliente se le entrega el video renderizado, nunca un archivo editable con estos recursos (licencia de Magnific).

7. **Los números y textos van completos, dentro de los márgenes** (corrección de Ger, VHT 18, 22/12: "el millon se escapa de los marguenes"). Los objetos sí pueden salir cortados por el borde.
8. **Los textos de la pantalla son texto editable** con los presets de Ger, no imágenes (Dariana V10, 22/12).
9. **Los textos van siempre centrados** (regla de Ger, 23/12: "que los textos el los tiene que tener centrados siempre"). El Diseñador reserva el lugar del bloque de textos con el centro en x 540 y el mismo aire a los dos lados, en la pantalla de muestra, en `00-lugar-de-textos` y en las medidas de `ficha.md`. El texto no tapa el objeto. Va escrito en cada pedido, y si una entrega llega corrida se devuelve antes de animar.

Primera pantalla animada en Premiere: Dariana V10, 22/12. Si a la ficha le falta algo, se anota acá.

## Ganchos: tres capas que no se repiten (aprobado 21/12, de Marketing Skills)
- El gancho tiene tres capas: lo que se ve, la primera frase y el texto en pantalla. Ninguna repite a otra. El texto grande nombra lo que la voz no dice (la cifra, el resultado) y la imagen muestra la prueba.
- Menú de arranques para variar ganchos: intriga, prueba primero, confesión, antes/después, elegir entre dos opciones, "la mayoría hace X, los que logran Y hacen Z". Siempre con frases que el cliente dice en el material; no se inventa voz.
- Si el cliente pide 2 o 3 versiones de un ad, lo primero que cambia entre versiones es el gancho, antes que el resto de la edición.
- Si el cliente pasa métricas de retención: si la gente se va en los primeros 3 segundos, se cambia el arranque; si se va antes del segundo 15, el problema es lo que sigue al gancho, no el gancho.

## Patrones: nunca encimados y nunca juntos (corrección de Ger, Dariana V11, 22/12)
- **Nunca un texto arriba de otro.** La línea chica va pegada a la clave, pero las letras no se tocan ni se cruzan. En "y sobre todo los / *clientes calificados*" la clave se partió en dos renglones y tapó la línea chica: si la clave ocupa dos renglones, se recalcula el bloque o se acorta la frase.
- **Las partes del patrón no aparecen juntas.** Primero una y después la otra, cada una cuando se dice.
- **Entradas siempre opuestas:** si una entra por la izquierda, la otra por la derecha; si una viene de arriba, la otra de abajo.
- **Siempre con los presets de Ger, en todos los textos:** "nuevo fade" va en cada texto, sin excepción (Ger, 22/12: "siempre usar MI PRESET DE NUEVO FADE"). **`TR FADE OUT` está prohibido** ("es muy malo"): si un texto copiado lo trae, se saca y se pone "nuevo fade". La entrada del patrón sale de "SLIDE RIGHT", "SLIDE LEFT" o "Slide up CLEAN", nunca de la animación que trae una plantilla copiada de otro video. En V9 a V11 se copió la de V2 y ese fue el error.
- **Separación y alineación (medido en lo que Ger corrigió en VHT 18, 22/12; cuadro de 1080x1920):** la línea chica va bien pegada a la clave, con su base a unos 12 px del tope de las letras altas (el agente la dejaba a 36-51 px). Alineada al borde izquierdo de la clave; Ger centró "haciendo llamadas de / 45 minutos" y "solo / 5 personas".
  - Deducido por el agente, falta que Ger lo confirme: si la línea chica tiene colas (p, g, y, q, j), unos 24 px para que no toquen la clave; si mide 75 % o más del ancho de la clave, va centrada.
- **Control antes de entregar:** mirar un cuadro de cada patrón con todas sus líneas en pantalla y medir que las cajas de las letras no se superpongan.

## Movimiento suave: regla fija de Ger (22/12)

Ger: "para suavisar las animaciones no me sirve que le pongas curva, tenes que agarrar en el ultimo keyframe ponerle suavizar entrada y en el primero suavizar salida, despues desplegas la palomita de los keyframes y arrastras el brasito a la izquierda y listo". Va siempre, en pantallas, fichas y zooms:

1. Cada movimiento lleva **dos keyframes**, el primero y el último. Nada de claves intermedias que imiten una curva.
2. Primer keyframe: **Suavizar salida**.
3. Último keyframe: **Suavizar entrada**.
4. Se despliega la propiedad y se **arrastra hacia la izquierda el brazo del último keyframe** (en el proyecto, sube la influencia de entrada).
5. **Cómo tiene que verse el gráfico de velocidad:** sube rápido, hace el pico cerca del principio y baja en una cola larga hasta 0. En la captura de Ger (Escala del regalo de VHT 18, en Movimiento) el pico está más o menos al 18 % del recorrido entre las dos claves.

Pasar las claves a "bezier" sin esa forma no cuenta como suavizado. En VHT 17 y 18 el agente lo dio por resuelto porque no había claves lineales, y Ger tuvo que hacerlo a mano.

**Duración:** la cola necesita tiempo para verse. En Cristian V3 y Dariana V11, Ger usó 19-20 cuadros en entradas de piezas y 21-60 en zooms; el agente usaba 6 a 11. En su proyecto de prueba "suavisado" (23-12), una posición duró 43 cuadros y una rotación 37.

**Velocidad de llegada de la última clave:** 0 con el bracito al 100 % (influencia de entrada 1) en todo lo que se mueve: Posición, Escala (zooms, fichas, íconos), Rotación y claves de transiciones. En Premiere, "Suavizar entrada" deja velocidad 0 con influencia 0,3333 y arrastrar el bracito a la izquierda la lleva a 1; "Suavizar salida" deja la salida en 0 con 0,3333. El tipo de clave sigue en 5 y la tilde queda en "Curva", así que eso no sirve de control: se controla que cada clave llegue a 0. Excepción: los presets de Ger (SLIDE, "nuevo fade", Zoom In/Out Ger smooth y los demás) conservan sus propias curvas. Corrección del 23-12 (VH 24): antes decía que la Escala llegaba a 0,244 veces la velocidad media y la Rotación a 0,07; así los zooms frenaban de golpe y Ger dijo que no estaban suavizados "como te enseñé".

**Desenfoque de movimiento:** en esos dos videos Ger animó con Transformar y obturación en 360, pero en VHT 18 suavizó sobre Movimiento. No es requisito del suavizado; falta preguntarle cuándo prefiere cada uno.

**Control:** se abre el gráfico de velocidad de cada movimiento y se compara con la forma del punto 5, y después se mira el movimiento en el video.

- **Virtual Hero (VH 24), solo este cliente. Hueco de los patrones (Ger, VH 24, 23-12-2026: "esta perfecto, dejalo como regla esas correcciones"):** 12 px (9 a 14) entre el pie de la línea chica y las letras que tiene justo debajo, colas incluidas, no la letra más alta de la clave. Se mide en el cuadro exportado, como en VHT 18.

## Virtual Hero (VHT 22 y 25), solo este cliente: pantallas centradas (Ger, 23-12-2026)
- [regla] **Pantallas centradas (Ger, previa 1 de VHT 22 y 25, 23-12-2026: "centralo bien en pantalla", "hay que centrar al medio porque queda desproporcionado a los costados", "hay que centrar los textos sin que tapen los objetos"):** el objeto y el bloque de textos van en el medio exacto del cuadro (x 540), medidos por lo que se ve (la tinta) en el último cuadro, y el texto nunca tapa al objeto. Vale también para las preguntas y para las fotos. Las fichas del diseñador traen el centro en 495: correr todo +45 px (`_herramientas\centrar-pantallas.py`).
- [regla] **Número en cifra y calce al lado del palito (Ger, VHT 22, 23-12-2026: "en vez de cinco pone 5 y vas a ver que va a encajar mejor despues del palito de la P a la derecha"):** en la línea chica de abajo el número va en cifra ("para 5 personas", "o 5 líderes"). Si la clave tiene una cola (p, g, q, j), la línea arranca justo a su derecha, a 12 px de las letras, y después se vuelve a centrar el bloque entero. En ese video el "cinco" de la línea de arriba quedó en letras y Ger lo aprobó así.
- Los textos y preguntas de pantalla llevan los mismos 12 px de hueco.

## Virtual Hero, solo este cliente: encaje de textos (Ger, 23-12-2026)
Ger pidió que sea regla ubicar los textos para que encajen bien entre sí, porque "eso veo que cuesta mucho todavia" (23-12-2026). Las medidas salen de los patrones que Ger aprobó o corrigió a mano (VHT 18, 22, 24 y 25), en cuadro de 1080x1920.
- [regla] **Antes de ubicar cualquier texto, mirar la hoja `Memoria de edicion\lecciones\clientes\virtual-hero\encaje-de-textos-aprobado.jpg`** y elegir a cuál de sus casos se parece.
- [regla] **Hueco:** 12 px (9 a 14) contra las letras que la línea chica tiene justo debajo o arriba, no contra la letra más alta de la clave. Una tilde que queda al costado no cuenta ("700 MIL DÓLARES").
- [regla] **Línea chica arriba:** arranca con el borde izquierdo de la clave (hasta 20 px de diferencia). Si mide el 75 % del ancho de la clave o más, va centrada sobre ella.
- [regla] **Línea chica abajo:** si la clave tiene un palito (p, g, q, j), entra en el hueco a su derecha ("para 5 personas" al lado de la P de "espacios"). Si no tiene, va corrida a la derecha ("que tienes acá"), con el borde izquierdo de la clave ("en comisiones") o centrada si es ancha. No se sale del ancho de la clave, salvo que sea más ancha y vaya centrada.
- [regla] **El bloque entero** se centra al final: en pantallas, en x 540 exacto; con la persona, cerca del medio (en lo aprobado, de 520 a 575). Nunca tapa caras ni objetos.
- [regla] **Si no encaja,** se cambia el texto (número en cifra, línea más corta), no el hueco.
