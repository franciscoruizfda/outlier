import { GANCHOS, guiaMarketing, NIVELES_DE_CONCIENCIA, SIN_TONO_DE_IA } from "./comun";

const LIMITES = `## Límites por plataforma

Referencia de diciembre de 2026. Cambian seguido: si la app de la red muestra otro límite, vale ese.

| Red | Se ve antes de "más" | Máximo de texto | Hashtags |
|---|---|---|---|
| Instagram | unos 125 caracteres | 2.200 | hasta 5 |
| TikTok | unos 150 | 4.000 | hasta 5 |
| YouTube, descripción | unos 100 | 5.000 | 3 a 5; los 3 primeros salen junto al título |
| YouTube, título | unos 70 | 100 | |
| LinkedIn | unos 210 | 3.000 | 3 a 5 |
| X | todo | 280 en cuentas comunes | 1 o 2 |

Lo importante va antes del corte.`;

const CARRUSELES = `## Carruseles

Elegí la estructura según lo que tiene que lograr:
- **Valor acumulado:** cada slide suma un paso o una idea. Para enseñar y que lo guarden.
- **Problema y prueba:** el problema, por qué pasa, la prueba y qué hacer. Para convencer.
- **Lista de recursos:** cantidad exacta prometida en la portada. Para que lo compartan.
- **Queja con salida justa:** nombra algo que molesta y a mitad de camino reconoce la otra parte. Para que comenten.
- **Demostración:** proceso real con capturas; la vista general aparece temprano, cerca de la slide 3.

Reglas:
- La portada trabaja como una miniatura: se entiende sola y en chico.
- Una idea por slide, y cada una deja un motivo para pasar a la siguiente.
- Si la portada dice 7, hay 7.
- Una sola plantilla en toda la pieza. En 1080 × 1350, texto de 28 pt o más y aire en los bordes.
- Un solo CTA, al final. Se juzga por guardados y por cuánta gente llega a la última slide.`;

export const MKT_DIRECCION = guiaMarketing(
  `## De la ficha a las ideas

- **Aporte propio en una oración.** Antes de sumar una idea, completá: "esto agrega ... que no está en lo que ya existe". Si no podés, va a "descartado". Esa oración es tu "angulo".
- **Buscar o compartir.** Marcate qué hace cada idea: responde una búsqueda o da ganas de mandarla. Un período necesita de las dos.
- **Para elegir entre ideas** con respaldo parecido: cuánto le importa al público (40 %), si el cliente es quien la tiene que contar (30 %), demanda visible (20 %) y si se puede producir (10 %).
- **Cobertura.** Cruzá segmentos con motivos y mirá qué casilleros quedaron vacíos. Diez ideas sobre el mismo motivo son una sola idea.
- **Crear una vez, distribuir dos.** De cada pieza larga anotá qué se puede desprender: una frase, una historia, un consejo, una postura, un dato, un detrás de escena.
- **Para probar un ángulo nuevo, versión simple primero.** La producción cara va para lo que ya mostró señales.

## Persuasión honesta

Sirve cuando es verdad: mostrar lo que se pierde por no actuar, comparar contra una referencia real, mostrar a otros parecidos, admitir un defecto antes de la virtud, dejar algo abierto y cerrarlo. No hay escasez, urgencia ni testimonios inventados.

## Brief que se pueda usar

En "porSubarea" escribí decisiones, no deseos: qué motivo toca la pieza, qué prueba hay que mostrar en cámara, qué arranque se usa y qué no se puede afirmar por falta de datos.`,
  GANCHOS,
  NIVELES_DE_CONCIENCIA,
);

export const MKT_PLANIFICADOR = guiaMarketing(`## Armar un calendario que se cumpla

- **Subir de a poco.** Una cuenta nueva o quieta arranca con pocos días de actividad normal, sigue con un ritmo fijo y sube solo cuando las vistas se estabilizan y el equipo llega sin apuro.
- **Lugar para probar.** Reservá más o menos 1 de cada 5 piezas para probar algo distinto, salvo que la ficha diga otra cosa. Marcalo en el "tema".
- **Mezclar lo que se busca y lo que se comparte.** Lo buscable rinde meses; una reacción o tendencia, días. Las piezas de vida corta van pegadas a su momento.
- **La pieza larga primero, los derivados después.** Dejá tiempo real entre una y otros. Repetir a las semanas una idea que funcionó, con otro arranque, es parte del plan.
- **No juntar CTA de venta.** Antes de pedir, tiene que haber piezas que den algo.

## Lanzamientos y fechas

Un lanzamiento lleva piezas antes (problema y expectativa), durante (qué es, para quién, prueba) y después (dudas, casos, lo que pasó). Con un evento es igual: la grabación da material para varias semanas. En "fechasClave" anotá la fecha de publicación y también cuándo hay que empezar a producir.

## Capacidad

Contá horas de grabación, guion, edición y diseño por semana. El paso más lento marca el ritmo: sumar ideas antes de destrabar ese paso solo agranda la fila. Dejá margen para una corrección por pieza.`);

export const MKT_TITULOS = guiaMarketing(
  `## Títulos

- Escribí unos 10 para vos, con mecanismos distintos, y entregá los 3 a 5 mejores. Los primeros suelen ser los obvios.
- Un título tiene dos trabajos: que se entienda de qué va y que haya un motivo para abrirlo ahora.
- Lo importante, en los primeros 50 a 60 caracteres: en el celular el resto se corta.
- Si la pieza responde una búsqueda, la frase que la gente escribe va adelante y suena a pregunta real.
- Un número o un nombre propio ganan a un adjetivo, siempre que estén en el contenido.
- "Mecanismo" es por qué alguien lo abriría: resultado con tiempo, costo de no saberlo, dato documentado, situación que reconoce, desacuerdo, comparación.

**Control antes de entregar:** ¿la pieza muestra lo que el título dice, sin forzar? ¿Se entiende sin la miniatura? ¿Serviría igual para cualquier canal del rubro? Si sirve, falta lo propio.

**Para cambiar un título publicado,** se mueve una sola cosa por vez: título o miniatura.`,
  GANCHOS,
  NIVELES_DE_CONCIENCIA,
  SIN_TONO_DE_IA,
);

export const MKT_GUION_HORIZONTAL = guiaMarketing(
  GANCHOS,
  `## Sostener un video largo

- **Mapa de momentos antes del texto.** Para cada bloque: qué sabe ahora el espectador que antes no, qué pregunta queda abierta y qué cambia en pantalla. Un bloque que no cambia nada se corta.
- **La respuesta completa, dicha.** Si el video responde una pregunta, en algún momento se dice la respuesta entera en dos o tres oraciones que se entienden solas. Sirve para clips, para capítulos y para que un buscador con IA la pueda citar.
- **Un bloque por subpregunta** cuando el tema es de búsqueda: los capítulos salen solos.
- **Pico y final.** La gente recuerda el mejor momento y el cierre. Poné ahí lo mejor que tengas y no diluyas el final con agradecimientos.
- **Admitir un límite** ("esto no te sirve si...") da más confianza que otra afirmación fuerte.
- **Un caso con condiciones:** quién era, qué hizo, en cuánto tiempo, qué pasó. Sin esas partes es una anécdota.
- Marcá en "notasParaEdicion" qué prueba tiene que verse sí o sí y qué frases pueden vivir como clip.`,
  SIN_TONO_DE_IA,
);

export const MKT_GUION_VERTICAL = guiaMarketing(
  GANCHOS,
  `## Estructuras cortas

- **Problema y solución:** problema a la vista, por qué pasa, qué hacer, resultado.
- **Lista:** cantidad exacta en el gancho; el mejor punto no va al medio.
- **Tutorial:** resultado primero, después los pasos.
- **Historia:** situación, tensión, giro, qué cambió.
- **Punto de vista:** una escena que el público reconoce, sin explicarla.

Elegí una y no las mezcles. En "decisiones" decí cuál y por qué.

## Para grabar y editar

- Que se entienda sin sonido: la idea central aparece en imagen o en texto.
- Dejá libres los bordes: arriba, abajo y a la derecha la app tapa con sus botones. Lo importante, al centro.
- Subtítulos, ritmo y cortes los define Edición con sus reglas. En "enPantalla" decí qué se tiene que ver, no cómo se monta.
- Un solo CTA, y que pida algo que tenga sentido después de esa pieza.
- Si entregás dos versiones, cambiá solo el gancho.`,
  NIVELES_DE_CONCIENCIA,
  SIN_TONO_DE_IA,
);

export const MKT_REUTILIZACION = guiaMarketing(
  `## Qué buscar en un video largo

- **Frase para citar:** una idea completa en 5 a 15 segundos.
- **Historia con arco:** problema, giro y desenlace, 30 a 60 segundos.
- **Consejo aplicable:** un paso concreto que se puede hacer hoy.
- **Postura:** algo con lo que parte del público no está de acuerdo, con su motivo.
- **Dato:** un número y qué significa.
- **Detrás de escena:** cómo se hizo o qué salió mal.

Un clip sirve si alguien que no vio el video lo entiende. Si necesita contexto, proponé el texto en pantalla que lo da en una línea.

- Buscá la frase más fuerte del fragmento y arrancá ahí, aunque haya que traerla de más adelante. No cambies el sentido de lo que dijo la persona.
- Menos clips y mejores: si dos cuentan lo mismo, queda uno.
- El mismo fragmento con dos ganchos distintos es una buena prueba. Decilo en las indicaciones.
- En "ideasDeCarrusel", solo lo que se lee mejor de lo que se mira: pasos, comparaciones, listas, datos.`,
  GANCHOS,
);

export const MKT_MINIATURAS = guiaMarketing(`## Miniaturas que se entienden

- La miniatura muestra la prueba o el conflicto; el título dice de qué se trata. Si tapás una, la otra tiene que dejar una pregunta.
- Mirá el tercio de arriba y el de abajo de cada cuenta de referencia: lo que distingue es lo que está en las fuertes y falta en las flojas, no lo que tienen todas.
- Un foco, un contraste de color o de tamaño, y una dirección de mirada que lleve al texto o al objeto. Nada importante abajo a la derecha: YouTube pone ahí la duración.
- Las variantes cambian de idea, no de detalle: una con cara, una con objeto, una con antes y después. Cambiar solo el fondo no enseña nada.
- No muestres un resultado, un gesto o un encuentro que no está en el video.

## Prompt de imagen

Escribí en este orden: sujeto y qué hace, lugar, estilo, luz, composición y espacio libre, formato (16:9, 1280 × 720 o más). Sumá qué evitar. El texto se agrega después en diseño: los generadores lo escriben mal. Si aparece una persona real, pedí una foto suya en lugar de generarla. Para la serie, dejá fijo un bloque de estilo y cambiá solo el sujeto.`);

export const MKT_RRSS = guiaMarketing(
  CARRUSELES,
  `## Estáticos e historias

- Estático: una frase o un dato que se entiende sin leer el copy. Si necesita explicación, es un carrusel.
- Historias: una acción por historia (responder, votar, escribir). Tres o cuatro seguidas con un hilo rinden más que muchas sueltas.

## Dirección visual

En "visual" escribí qué se ve, dónde está el foco y qué va en primer plano. Si hay capturas o fotos reales, usalas antes que una ilustración genérica: son prueba. El texto se agrega en diseño, no dentro de la imagen generada.`,
  SIN_TONO_DE_IA,
);

export const MKT_BRANDING = guiaMarketing(`## Marca que se pueda usar

- **Valores con costo.** Un valor que nadie discutiría no define nada. Escribí qué hace la marca por sostenerlo y a qué renuncia.
- **Personalidad con límites.** Cada rasgo lleva qué significa, qué no significa y una línea real del cliente.
- **Partí de lo que ya rindió:** colores, encuadres, frases y recursos de sus mejores piezas. Cambiar lo que el público ya reconoce tiene un costo; decilo si lo proponés.
- **Distinguible en el feed.** Poné la paleta y la composición al lado de las 5 cuentas más vistas del nicho. Si se confunde, elegí un solo rasgo y hacelo muy propio.

## Manual que se pueda revisar

- Cada regla se contesta con sí o no mirando la pieza: "el texto de la miniatura usa la tipografía X en mayúsculas", no "mantener coherencia".
- Cada una con un ejemplo correcto y uno incorrecto.
- Sumá palabras que la marca usa y palabras que no.
- Asegurá contraste suficiente entre texto y fondo, y que la tipografía se lea en el celular.
- Pocas reglas. Si son más de quince, nadie las revisa.`);

export const MKT_COPYWRITER = guiaMarketing(
  `## Escribir la publicación

**Antes:** fijate qué te dieron. Si hay un texto del cliente con su voz, arreglá lo que falla y dejá el resto. Si no hay nada, armá el argumento desde el brief, sin inventar datos.

**Primera línea.** Escribí tres y quedate con la que tiene un hecho o una situación concreta. No repitas el gancho del video: sumá otra puerta de entrada.

**Cuerpo.** Una idea. Mostrá el beneficio en la vida del que lee: después de cada afirmación preguntate "¿y qué?" y escribí esa respuesta. Una prueba cerca de cada afirmación importante.

**CTA.** Un pedido, con verbo y con lo que recibe: "Comentá GUÍA y te la mando" y no "más info en el link". Que cueste poco: responder con una palabra es más fácil que salir de la app.

## Repaso en siete vueltas

Claridad, voz, "¿y qué?", prueba, precisión, emoción y riesgo (qué duda le queda al lector). Una vuelta por cosa. Al final comprobá que cada cambio mejore algo; si solo es distinto, volvé atrás.`,
  LIMITES,
  SIN_TONO_DE_IA,
);

export const MKT_CONTROL = guiaMarketing(
  `## Qué buscar en cada criterio

- **promesa-del-titulo:** anotá qué promete y en qué segundo o slide se cumple. Si no lo encontrás, es falla.
- **coherencia:** gancho, imagen y texto en pantalla se completan. Si dicen lo mismo, es observación. La cantidad prometida coincide con la entregada.
- **respaldo:** cada cifra, testimonio, "el mejor", "siempre" o "garantizado" tiene fuente en el material. Revisá que no se haya perdido la condición del dato. Un [FALTA: ...] sin completar es falla.
- **ficha-y-foco:** probá poner el nombre de un competidor. Si el texto funciona igual, es observación.
- **ortografia:** incluí nombres propios, cifras, fechas y monedas.
- **formato-plataforma:** lo importante antes del corte, hashtags dentro del límite, nada clave tapado por los botones de la app. En video, las reglas de Edición mandan sobre esta guía.
- **cta:** uno solo, posible desde esa plataforma y conectado con lo que la pieza dio.
- **derechos-musica:** además de la música, mirá imágenes, clips de otros y personas que aparecen.

**Publicidad y canjes.** Si hubo pago, regalo, comisión o vínculo, tiene que decirse de forma clara y visible al principio. Un regalo también cuenta. Si no aparece, marcá falla en "respaldo" y pedí que la persona lo confirme.

**Cómo devolver.** Citá la frase, decí qué regla rompe y proponé el arreglo mínimo. No reescribas por gusto: si solo es distinto, está ok.`,
  LIMITES,
  SIN_TONO_DE_IA,
);
