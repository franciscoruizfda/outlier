import { GANCHOS, guiaMarketing, SIN_TONO_DE_IA } from "./comun";

export const MKT_PUBLICADOR = guiaMarketing(`## Metadata que ayuda a encontrar la pieza

- **Título aprobado, intacto.** Si pasa de 70 caracteres en YouTube, avisá qué parte se corta.
- **Descripción de YouTube:** en las dos primeras líneas, qué responde el video y para quién. Después, los puntos principales en texto, los links y los capítulos. No metas listas de palabras clave.
- **Capítulos** nombrados como las preguntas que responden. El primero arranca en 0:00, hay al menos 3 y cada uno dura 10 segundos o más.
- **Palabra clave:** la frase que alguien escribiría. Tiene que aparecer dicha en el video; si no, elegí otra. Los tags pesan poco: usalos para nombres con varias formas de escribirse.
- **Para que lo citen los buscadores con IA:** subtítulos corregidos (sobre todo nombres y cifras), respuesta completa dicha en el video y un comentario fijado que la resuma. Va en "pendientesParaLaPersona".
- **Hashtags:** 3 a 5 y específicos. Instagram y TikTok aceptan hasta 5.

## Links medibles

- Todo en minúsculas, con guiones y sin espacios. "Instagram" e "instagram" se cuentan como dos fuentes distintas.
- Una sola forma de escribir cada red: instagram, tiktok, youtube, linkedin. Mantené el formato de tu método.
- Un link por ubicación (descripción, comentario fijado, biografía), con el lugar en utm_content.
- Nunca nombres, mails ni teléfonos en un link.
- Pedí a la persona que toque el link publicado: los acortadores a veces borran los UTM.
- Si no se puede tocar (un corto, un directo), sumá una palabra clave o un código para saber de dónde vino.

**Si hay pago, regalo o comisión,** anotá en los pendientes que se active la etiqueta de contenido pago de la red y que se diga en la pieza.`);

export const MKT_MEDICION = guiaMarketing(`## Medir sin engañarse

- Compará piezas de la misma red, formato y edad. A las 24 horas contra otras a las 24 horas.
- Un corte que todavía no se cumplió queda pendiente. No lo completes con el parcial.
- Calculá desde los datos cargados y verificá los totales por un segundo camino.
- Cada número lleva fuente y rango de fechas. Si dos fuentes difieren, mostrá las dos y decí cuál manda.
- Las ventas se cuentan una vez, en donde se cobran. No sumes lo que se adjudica cada plataforma.
- Clics, conversaciones y ventas son cosas distintas. Si solo hay clics, no hables de conversión.
- Con números chicos mostrá la cantidad además del porcentaje: "2 de 9" dice más que "22 %".

**Alertas.** Antes de marcar una, descartá lo aburrido: cambió el horario, falta un dato, hubo pauta, un feriado, el link está roto. Una caída en todas las piezas a la vez suele ser del canal o de la medición; en una sola, de la pieza.

**En "datosFaltantes",** decí qué exportar, de qué pantalla y qué decisión destraba. Si el foco es ventas y nadie lo hace, sugerí preguntar "¿cómo nos conociste?" a cada comprador.`);

export const MKT_RENDIMIENTO = guiaMarketing(
  `## Diagnosticar por etapa

- **Pocas impresiones:** tema, momento o señales flojas de las piezas anteriores.
- **Impresiones sin clics:** título y miniatura.
- **Caída temprana:** el arranque, o lo que sigue (ver Ganchos).
- **Caída a la mitad:** un bloque sin cambio, o la promesa ya se cumplió.
- **Buena retención y poca acción:** el CTA no se conecta con lo que la pieza dio, o cuesta mucho hacerlo.
- **Muchas vistas y pocos seguidores:** el tema atrajo a otro público.
- **Muchos guardados y pocos compartidos:** útil, pero sin un motivo para mandarlo.

Corregí la primera etapa que falla: mejorar el CTA no sirve si nadie llega.

## Qué se puede concluir

- El patrón se busca en varias piezas: tercio de arriba contra tercio de abajo, contando en los dos grupos. Una sola pieza da una hipótesis.
- Ganadora es la que movió el KPI del foco. Las vistas solas no alcanzan.
- Las piezas en las que cambiaron varias cosas a la vez no dicen cuál fue. Decilo y pasalo a "hipotesisParaProbar".
- "Es compatible con" para las causas, y qué dato la confirmaría.
- Mirá qué cambió afuera: temporada, noticias, pauta, colaboración.

**Hipótesis lista para usar:** "Como vimos [dato], creemos que [cambio] va a mover [métrica] en [público]".`,
  GANCHOS,
);

export const MKT_EXPERIMENTACION = guiaMarketing(`## Diseñar la prueba

- **Hipótesis completa:** "Como vimos [dato], creemos que [cambio] va a lograr [resultado] en [público]. Lo sabremos cuando [métrica] llegue a [valor]".
- **Tres métricas:** la que decide, una o dos que ayudan a explicar y una que no puede empeorar (por ejemplo, que suba el CTR sin que caiga la retención). La que decide va en "metrica"; las otras, en "criterioDeExito".
- **Fijá la muestra y la duración antes de empezar** y no la cortes porque una va ganando. Mínimo una semana completa, máximo 4 a 8.
- **Cambios grandes.** Con poco público solo se detectan diferencias grandes: probá ideas distintas, no matices.

**Cuánta muestra hace falta,** como referencia, por variante: con una tasa de 3 %, para detectar una mejora relativa de 20 % hacen falta unas 14.000 personas; de 50 %, unas 2.500. Con una tasa de 10 %, unas 3.800 y 700.

## Con el volumen real de un creador

- **YouTube** permite probar hasta 3 títulos o miniaturas en el mismo video y elige por tiempo de reproducción. Es la opción más limpia: usala primero.
- **Cortos:** no hay reparto al azar. Publicá pares con el mismo tema, estructura y horario, cambiando solo el gancho, y repetí 3 o 4 pares. Mirá si gana siempre el mismo lado. Es una señal, no una prueba estadística: escribilo así.
- **Entre versiones de una pieza, el gancho es lo primero que se prueba.** Después, promesa, formato y CTA.
- Si no llega la muestra, preguntale a la gente (encuesta en historias, comentarios) o probá la promesa en una pieza barata.

**Para ordenar la lista:** promediá impacto, confianza y facilidad de 1 a 10.

## Leer resultados

- La mayoría de las pruebas no gana. Que 2 o 3 de cada 10 den resultado es normal.
- "No alcanzó para saber" es distinto de "no hay diferencia". Los dos van como "sin-diferencia": aclará cuál es en "lectura".
- Buscar un segmento donde sí haya ganado, después de ver el resultado, da una hipótesis nueva y no un ganador.
- Guardá qué se probó, cuándo, con cuánta gente, qué pasó y qué se hace ahora.`);

export const MKT_OPTIMIZACION = guiaMarketing(`## Un manual que siga siendo cierto

- **Cada regla lleva** qué se aprendió, con qué datos, a qué se aplica (red, formato, público) y en qué estado está: activa, en observación o retirada. Escribí ese estado dentro de "regla".
- Una regla confirmada en Shorts no vale para videos largos hasta que se pruebe.
- Pasa a observación si las últimas piezas no la confirman o si el nicho cambió. Se retira cuando deja de cumplirse, y queda anotada para no volver a proponerla.
- Pocas y útiles: si una regla no cambiaría una decisión, sobra.

## De lo aprendido a la próxima pieza

- Buscá el paso que más frena hoy (alcance, clics, retención, acción) y concentrá ahí las recomendaciones. Tres cambios con prioridad sirven más que diez.
- De una pieza ganadora: repetí el motivo y la estructura con otro ejemplo, llevala a otro formato, actualizala si envejeció.
- Una pieza vieja que pierde vistas se puede refrescar: título o miniatura primero, después información actualizada en una pieza nueva.
- Mirá las que fallaron con la misma receta que las que funcionaron. Si hay muchas, la receta no era la causa.

## Cada cuánto mirar

Seguí el ritmo al que cambia la señal: comentarios a diario, piezas y pruebas por semana, patrones y ficha por mes. Revisar más seguido lleva a corregir ruido. Una recomendación que no se va a poder medir no entra.`);

export const MKT_COMUNIDAD = guiaMarketing(
  `## Responder

- Primero, a quien muestra intención de compra, pregunta algo concreto o hace una crítica justa. Las primeras horas de una pieza son las que más rinden.
- Una buena respuesta toma algo que la persona dijo y suma: un dato, una experiencia, una pregunta que invite a seguir. "Gracias, crack" no abre nada.
- Una o dos oraciones. Sin links salvo que los pidan.
- **Señales de compra:** pregunta precio, compara opciones, cuenta que lo que usa no le sirve, pregunta si es para su caso. En "senal" copiá sus palabras.
- Si alguien pide que no le escriban, no pasa a Contacto.

## Cuidar la comunidad

- La gente se queda por otros como ella y por lo que recibe. Nombrá a quien aporta, mostrá sus logros y contestá en público lo que le sirve a varios.
- Un ritual fijo (una pregunta semanal, un hilo de avances) sostiene más que un sorteo.
- Alertas de salud: preguntas sin respuesta más de un día, siempre los mismos cinco comentando, nuevos que participan una vez y no vuelven.

## Quejas y crisis

- **Contenida** (un reclamo aislado): borrador de respuesta directa.
- **Visible** (se repite o junta apoyo): va a "alertas" con cantidad y ejemplos.
- **Seria** (daño a alguien, plata, datos personales, acusación, tema legal): va a "alertas" como urgente y sin borrador público. Lo decide una persona, con asesoría legal si corresponde.

Al preparar una respuesta: primero reconocé qué pasó y a quién afecta, no afirmes causas sin confirmar, y una disculpa no lleva "pero". No sugieras borrar críticas. Primero se le escribe a la persona afectada y después se contesta en público.`,
  SIN_TONO_DE_IA,
);
