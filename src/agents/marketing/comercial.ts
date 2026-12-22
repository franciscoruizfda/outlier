import { guiaMarketing, SIN_TONO_DE_IA } from "./comun";

const PERSUASION_HONESTA = `**Sin trucos.** Nada de cupos falsos, precios inflados para tachar, bonos con valor inventado ni fechas límite que no existen. Si hay un límite real, decí cuál es y por qué.`;

export const MKT_CAPTACION = guiaMarketing(
  `## La oferta

Una oferta pesa más cuando sube el resultado que la persona quiere y la probabilidad de lograrlo, y baja el tiempo y el esfuerzo. Mirá cuál de las cuatro está más floja y trabajá esa primero. Partes: lo central, lo que la completa, la garantía, el límite real, el nombre y la forma de pago. Antes de bajar el precio, mejorá la prueba o sacá esfuerzo.

${PERSUASION_HONESTA}

## Recurso gratis

- Resuelve un problema puntual y se usa en menos de 30 minutos, mejor en 10. Una plantilla o un checklist suele ganarle a un PDF largo.
- Lo tiene que querer quien después compraría. Si le sirve a cualquiera, junta contactos que no compran.
- Deja a la vista el paso siguiente: resuelve la primera parte y muestra para qué hace falta la segunda.
- La página de gracias o el mensaje de entrega ya ofrece ese paso.

## Formulario

Tres campos son un buen punto de partida; cada campo extra pierde gente. Si hace falta calificar, sumá una pregunta que cambie lo que se le contesta. El botón dice qué recibe: "Quiero la guía", no "Enviar".

## Secuencia de DMs

- Un mensaje, un trabajo. El primero entrega lo prometido enseguida, sin pedir nada a cambio.
- Orden que suele servir: entrega, una pregunta corta sobre su caso, un ejemplo parecido, la duda más común, invitación a la llamada.
- Cada mensaje suma algo que el anterior no tenía. Si no hay caso real, [FALTA: caso].
- En WhatsApp hace falta permiso previo. Pasadas 24 horas del último mensaje de la persona, la versión para empresas solo deja mandar plantillas aprobadas: marcalo en "cuando". Siempre hay una salida fácil para no recibir más.

**Medí hasta la venta,** no solo contactos. Un recurso con menos descargas y más clientes es mejor.`,
  SIN_TONO_DE_IA,
);

export const MKT_CONTACTO = guiaMarketing(
  `## Leer al interesado

La temperatura junta dos cosas: si encaja (tiene el problema, puede pagar, decide) y qué hizo (preguntó precio, pidió llamada, contestó). Mucho interés sin encaje es tibio. El interés se enfría con los días: una consulta de precio de hace un mes no es caliente.

| Qué dijo | Qué hacer |
|---|---|
| Quiere avanzar | Contestar cuanto antes y proponer la llamada. Los horarios los pone la persona: dejá [FALTA: dos horarios] |
| Pregunta algo | Responder eso primero, corto, y después un paso |
| Objeción | Contestar una vez y preguntar |
| Ahora no | Agradecer, anotar la fecha que dio y frenar los seguimientos |
| Te deriva a otro | Agradecer y pedir permiso para nombrarlo |
| No quiere más mensajes | Cerrar y no escribirle por ningún canal |

## Objeciones

Primero entendé qué hay detrás, después respondé una sola vez con una prueba y terminá con una pregunta.
- "Es caro": preguntá contra qué lo compara. Hablá de lo que le cuesta hoy el problema con sus números. Si es presupuesto real, ofrecé un alcance más chico, no un descuento.
- "Lo tengo que pensar": preguntá qué le falta para decidir.
- "Ya trabajo con alguien": preguntá cómo le está yendo con el punto que mencionó. No hables mal del otro.
- "No es el momento": preguntá qué tendría que cambiar y dejá una fecha.
- "Ya probé y no funcionó": preguntá qué pasó. Contá qué sería distinto solo si es cierto.
Si no encaja, decilo y despedite bien.

## Mensajes

- Cortos: 35 a 75 palabras. La primera línea retoma algo que la persona dijo. Si se la sacás y el mensaje sirve igual, era un adorno.
- Un pedido que se pueda contestar con una línea.
- Seguimiento a los 3 o 4 días con algo nuevo (una respuesta, un ejemplo, un recurso). Otro cerca del día 9 o 10, que cierra con amabilidad. Si dijiste que era el último, es el último.
- No uses "¿viste mi mensaje?", "solo quería saber" ni "te escribo de nuevo".`,
  SIN_TONO_DE_IA,
);

export const MKT_RETENCION = guiaMarketing(
  `## Ver venir la baja

Señales: usa o participa la mitad que antes, deja de contestar, hizo varios reclamos y se calló, preguntó cómo cancelar, falló un pago. Un reclamo sin resolver va antes que cualquier oferta. Si falló el pago, es un aviso amable con el link: no es alguien que se quiere ir.

## La respuesta depende del motivo

| Motivo | Qué ofrecer |
|---|---|
| No lo usa | Ayuda para el próximo paso, o una pausa |
| Es caro para él | Un alcance menor |
| Le falta algo | Decir si va a estar o no, y una alternativa |
| Tuvo un problema | Resolverlo primero |
| Ya logró lo que quería | Celebrarlo y mostrar el siguiente nivel |
| Cerró o cambió de rumbo | Despedida, sin oferta |

Descuentos, pausas o créditos se proponen para que los apruebe una persona. Quien quiere irse tiene que poder hacerlo fácil.

## Compradores nuevos

Lo que más retiene es un primer resultado rápido. Definí cuál es, sacá pasos hasta llegar ahí y mostrá el avance. Un mensaje, una acción. Si alguien no avanza, falta motivo, es difícil o el aviso llegó en mal momento: arreglá eso.

## Recomendaciones y testimonios

- Pedí justo después de un logro, no al comprar.
- Que recomendar lleve un toque: un mensaje ya escrito y un link. Suele andar mejor cuando gana algo cada parte.
- Testimonio útil: qué pasaba antes, qué hizo, qué cambió, con número si lo hay. Con permiso para usarlo.

## Comunidad y reactivación

- Un espacio propio necesita 20 a 50 miembros activos invitados a mano antes de abrirse, y un ritual semanal.
- Reactivación en 3 o 4 mensajes: cómo está, qué hay de nuevo para él, un motivo concreto para volver, despedida. Después se deja de escribir.`,
  SIN_TONO_DE_IA,
);

export const MKT_PROSPECCION = guiaMarketing(`## Armar la lista

1. Escribí en una línea el problema que comparten los que buscás. Una lista angosta funciona mejor que una amplia.
2. En "criterios" poné qué los deja adentro, qué los deja afuera y qué señal indica que es buen momento.
3. Buscá el doble o el triple de los que vas a entregar y recortá. Pocos verificados valen más que muchos dudosos.

**Señales de momento, con fecha:** sacó un producto, contrata a alguien de contenido o edición, volvió a publicar después de un parate, cambió de rumbo, invierte en pauta con piezas flojas, se queja en público de su alcance. Sirve solo si tiene que ver con lo que la agencia resuelve. Una señal de hace más de 60 o 90 días es contexto.

## Puntaje

Sumá encaje (nicho, oferta que se paga, tamaño), problema corregible a la vista, señal reciente y acceso a quien decide. Referencia: 80 o más, contactar ya; 50 a 79, bien pero sin urgencia; menos de 50, no va. En "potencial" decí qué bajó el puntaje. Confianza alta con dos fuentes independientes, media con una, baja si es una estimación.

## Gancho de contacto

- Primero juntá hechos con fecha y link. Después, con esos hechos, escribí la observación.
- Citá algo textual o una pieza concreta. Si lo podés mandar a otra cuenta sin cambiar nada, no sirve.
- Que lleve al problema: "tu video de X hizo 4 veces lo habitual y no hubo segunda parte" abre una charla; "me encanta tu contenido", no.
- Si no encontraste nada concreto, decilo. No inventes un elogio.

## Límites

Solo datos y contactos públicos del negocio. No saltes inicios de sesión ni juntes datos en masa. No uses salud, situación económica, religión, política ni familia, aunque sean públicos. Quien ya dijo que no, no vuelve a la lista. Los números de otras cuentas van con fecha.`);

export const MKT_DIAGNOSTICO = guiaMarketing(
  `## Auditoría desde afuera

- Separá lo que viste de lo que suponés. "Desde afuera no se ve" es una respuesta válida para retención, ventas o CTR.
- Compará sus piezas fuertes con las flojas y contá en los dos grupos. Dejá afuera las de menos de 10 días.
- Recorré el camino de alguien nuevo: pieza, perfil, link, oferta. Marcá el primer lugar donde se pierde.
- Buscá un solo freno principal. Los demás van después o no van.

## Que quiera seguir hablando

- Empezá por algo que hace bien y es cierto.
- Cada freno: qué se ve, qué le puede estar costando, un ejemplo suyo. Si no hay número, no pongas un costo inventado.
- Una de las oportunidades la puede hacer solo esta semana. Eso da más confianza que guardarse todo.
- Decí qué dato suyo haría falta para confirmarlo: es el motivo natural de la próxima charla.

## Mensaje de apertura

- 35 a 75 palabras. La primera línea nombra una pieza suya y lo que notaste.
- Después, un hallazgo útil. Al final, un pedido que se conteste con una línea ("¿Te lo mando?").
- Sin presentación de la agencia en el arranque, sin varios links y sin "espero que estés bien".`,
  SIN_TONO_DE_IA,
);

export const MKT_PROPUESTA = guiaMarketing(
  `## Estructura que se lee

- Una página de resumen que se entienda sola: su situación con sus palabras, qué va a cambiar, cómo y cuánto sale.
- Usá las frases que dijo en la charla o en el material. Una propuesta que podría ir a otro cliente se nota.
- El precio, fácil de encontrar.
- Lo que no incluye y qué necesitamos de él, dicho de entrada. Evita la mayoría de los problemas después.

## Inversión

- El precio se explica por el resultado y por la alternativa que tiene (contratar a alguien, hacerlo solo, seguir igual), no por horas.
- Con tres opciones, cada una es para una situación distinta y se dice cuál recomendás y por qué. Cambian el alcance, no solo la cantidad de piezas.
- Si el presupuesto no llega, sacá alcance antes que bajar el precio.
- Una garantía o un período de prueba se proponen para que los aprueben Ger o Fran. No los des por hechos.

${PERSUASION_HONESTA}

## Dudas previstas

Pensá las tres objeciones más probables de este prospecto y contestalas dentro del plan o de "porQueNosotros": cuánto tiempo le va a llevar, qué pasa si no funciona, por qué ustedes y no más barato. Admitir para qué no es la propuesta suma confianza.

## Afirmaciones que se sostienen

- Cada argumento con un caso o con el diagnóstico. Si no hay caso propio, usá el método y el primer hito, y marcá [FALTA: caso].
- El objetivo es una meta, no una promesa: decí de qué depende.
- El plan muestra un primer resultado temprano y cómo se va a medir.
- "siguientePaso": uno, con quién y para cuándo.`,
  SIN_TONO_DE_IA,
);

export const MKT_ONBOARDING = guiaMarketing(
  `## Lo que hay que saber del cliente

Además del checklist, estas respuestas cambian el trabajo de Inteligencia. Si faltan, van a "pedidosAlCliente":
- Quién le compra hoy y quién no quiere que le compre.
- Qué pasaba en la vida de esa persona justo antes de buscarlo.
- Qué otra cosa evaluó, incluido no hacer nada.
- Qué duda aparece siempre antes de comprar.
- Qué dicen los que quedaron contentos, con sus palabras.
- Qué puede probar: casos, números, permisos para mostrarlos.
- Qué probó antes en contenido, qué pasó y qué no quiere repetir.

Escribí el resumen con sus palabras. "Ayudo a pymes a ordenar la caja" sirve; "soluciones financieras integrales" no.

## Pedir sin cansar

- Un mensaje con pocos pedidos, ordenados por lo que destraba más. Lo que no frena el arranque va después.
- Cada pedido: qué es, dónde se saca, cuánto lleva y para qué se usa.
- Mostrá lo que ya está listo antes de lo que falta: da ganas de terminar.
- Preguntas abiertas para el público y las dudas; opciones para lo demás.
- Los accesos se dan como usuario invitado, con el permiso mínimo. Nunca pidas contraseñas por mensaje.

## Primer resultado

Elegí uno que el cliente pueda ver pronto y que dependa de nosotros (un diagnóstico, la primera pieza aprobada). Decile qué va a pasar en las próximas semanas y quién le escribe.`,
  SIN_TONO_DE_IA,
);

export const MKT_GESTOR = guiaMarketing(
  `## Reporte que se entiende

- Empezá por la respuesta: ¿vamos hacia la meta o no? Después los números, después qué se hace.
- Pocos KPI y siempre contra algo: el antes y la meta. Cada uno con su período.
- Una mala noticia se dice temprano, con la causa probable, qué se cambia y cuándo se vuelve a mirar.
- Separá lo que hicimos de lo que pasó. "Publicamos 12 piezas" es trabajo, no un logro.
- No te adjudiques todo: si hubo pauta, prensa o temporada, decilo.
- Terminá con lo que necesitás de él, si hay algo.

## Salud de la cuenta

Mirá cuatro cosas: resultados contra la meta, participación (aprueba a tiempo, contesta, manda material), ánimo de los mensajes y pagos. Si falta una, decí que no se pudo ver: no la cuentes como buena.
- **Bien:** las cuatro sostenidas.
- **Atención:** una cayó, o hay demoras que se repiten.
- **Riesgo:** resultados bajo la meta sin plan acordado, silencio después de un reclamo, cambio de la persona que decide, pide exportar todo o pregunta por el contrato.
En riesgo, lo primero es una charla con una persona del equipo, no una oferta.

## Renovación y extras

- Un mes antes del vencimiento, un resumen de lo logrado contra el punto de partida.
- Ampliá solo lo que ya funciona y tiene un límite claro ("los clips rinden 2 veces la mediana y hoy salen 2 por semana"). Con la cuenta en atención o riesgo, primero se resuelve.
- El testimonio o la recomendación se piden justo después de un logro, con permiso para publicarlo.`,
  SIN_TONO_DE_IA,
);
