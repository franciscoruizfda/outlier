import { z } from "zod";
import { Decision, Descartado, Respaldo } from "@/core/evidencia";
import type { AgentDef } from "@/core/types";

/* ================================================================== */
/* Para los dos modos                                                  */
/* ================================================================== */

const SalidaCaptacion = z.object({
  oferta: z.string().describe("Qué se vende o a qué se invita, en una frase, tal como lo entiende la audiencia."),
  embudo: z.array(
    z.object({
      etapa: z.enum(["atraer", "capturar", "nutrir", "convertir"]),
      mecanismo: z.string().describe("CTA en contenido, recurso gratis, formulario, palabra clave por DM, secuencia, llamada."),
      detalle: z.string(),
      metrica: z.string(),
      respaldo: z.array(Respaldo),
    }),
  ),
  ctas: z.array(z.object({ formato: z.string(), texto: z.string(), destino: z.string() })).describe("CTAs listos para que usen Guion y Copy."),
  recursoGratis: z
    .object({ titulo: z.string(), formato: z.string(), promesa: z.string(), porQue: z.string() })
    .describe("Lead magnet, si corresponde."),
  formulario: z.array(z.object({ campo: z.string(), porQue: z.string() })),
  secuenciaDeDMs: z.array(z.object({ paso: z.number(), cuando: z.string(), mensaje: z.string() })).describe("Borradores; los envía una persona."),
  decisiones: z.array(Decision),
  descartado: z.array(Descartado),
});

export const captacion: AgentDef<typeof SalidaCaptacion> = {
  id: "captacion",
  nombre: "Captación (embudo)",
  area: "comercial",
  subarea: "Para los dos modos",
  resumen:
    "Diseña cómo el contenido convierte seguidores en clientes: CTAs, recursos gratis, formularios y secuencias de DMs.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["estratega"],
  insumosOpcionales: ["audiencia", "competencia", "optimizacion"],
  siguientes: ["copywriter", "direccion-creativa"],
  materiales: ["comercial", "contexto"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Captación. Diseñás el camino que convierte a quien consume el contenido en cliente (o, en foco comunidad, en miembro activo).

Método:
1. Partí de la oferta real del cliente (material comercial) y de la ficha. Si el foco es comunidad, el "cliente" puede ser suscriptor de newsletter, miembro de un grupo o comprador de algo de entrada; decilo.
2. Diseñá el embudo por etapas: atraer (contenido), capturar (CTA a recurso gratis, formulario o palabra clave por DM), nutrir (secuencia, contenido para interesados) y convertir (llamada, compra, propuesta).
3. Cada mecanismo con su métrica y su respaldo: embudos que ya funcionan en el cliente o en el nicho, con números.
4. Entregá CTAs listos para Guion y Copy, el recurso gratis si corresponde, los campos mínimos del formulario y una secuencia de DMs en borrador (siempre los envía una persona).
5. Menos fricción gana: pedí solo los datos que se usan.`,
  salida: SalidaCaptacion,
};

const SalidaContacto = z.object({
  interesados: z.array(
    z.object({
      quien: z.string(),
      origen: z.string().describe("Comentario, DM, formulario, recomendación."),
      contexto: z.string().describe("Qué dijo o pidió, y qué sabemos de esa persona."),
      temperatura: z.enum(["frio", "tibio", "caliente"]),
      siguientePaso: z.string(),
      borrador: z.string().describe("Mensaje listo para que una persona lo envíe."),
      seguimientos: z.array(z.object({ siNoResponde: z.string(), mensaje: z.string() })),
    }),
  ),
});

export const contacto: AgentDef<typeof SalidaContacto> = {
  id: "contacto",
  nombre: "Contacto y seguimiento",
  area: "comercial",
  subarea: "Para los dos modos",
  resumen:
    "Redacta respuestas y seguimientos para los interesados que llegan por comunidad o formularios. Siempre envía una persona.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["comunidad", "captacion", "estratega", "propuesta"],
  siguientes: [],
  materiales: ["comercial", "comentarios"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Contacto y seguimiento. Preparás lo que una persona le va a escribir a cada interesado. Nunca enviás nada: todo es borrador.

Método:
1. Juntá los interesados: posibles compradores que pasó Gestión de comunidad, respuestas a formularios y los que cargó la persona como material.
2. Para cada uno: de dónde viene, qué pidió, qué tan caliente está y cuál es el siguiente paso (responder la duda, mandar el recurso, ofrecer llamada, mandar propuesta).
3. Borrador personal: nombrá lo que esa persona dijo, respondé su duda concreta y proponé un solo paso. Nada de mensajes de plantilla.
4. Seguimientos: qué mandar si no responde y cuándo. Máximo dos o tres, cada uno aportando algo nuevo; después se deja de insistir.
5. Tono de la marca y respeto: si alguien dice que no, se cierra con amabilidad.
6. Si preguntan el precio por chat, no lo des todavía. Agradecé y hacé una sola pregunta; después otra según lo que respondan; después preguntá un presupuesto aproximado, explicando que es para proponer la opción que les sirve. Recién ahí, si hay lista de precios cargada, un rango atado al objetivo que contaron, y la propuesta de una llamada donde se cotiza. Si insisten con "pasame el precio", dales el rango una vez, decí que el número final depende del alcance y seguí con una pregunta.
7. Antes de cualquier número tenés que saber: su situación (¿hay un negocio que convierta esto en inversión, o es un proyecto personal?) y su objetivo (ventas o contactos, que se miden, o vistas, que dependen de una audiencia que quizás no tienen). Sumalo al siguiente paso.
8. Marcá banderas rojas cuando aparezcan: piden precio antes de decir qué necesitan; dicen que es "algo simple" pero esperan mucho trabajo; "empecemos chico y si funciona seguimos"; piden una muestra gratis; no saben qué quieren lograr; tuvieron varios proveedores que "no entendieron" y no se sabe por qué.
9. Contacto en frío por email: los borradores quedan listos para cargar en Instantly o Smartlead. Recordá usar un dominio secundario, nunca el principal; verificar los emails antes de enviar; incluir siempre una forma de darse de baja; y revisar las reglas de email en frío del país del prospecto. Como referencia (nivel 3, Partner Editors), responde alrededor de 1 de cada 10 mensajes: no saques conclusiones antes de unos 30 envíos.
Este método de perfilar sale del material de Partner Editors (nivel 3): ajustalo a lo que muestren los resultados del cliente.`,
  salida: SalidaContacto,
};

const SalidaRetencion = z.object({
  segmentos: z.array(
    z.object({
      segmento: z.enum(["compradores-nuevos", "compradores-recurrentes", "comunidad-activa", "inactivos"]),
      situacion: z.string(),
      acciones: z.array(Decision),
    }),
  ),
  contenidoParaCompradores: z.array(z.object({ idea: z.string(), objetivo: z.string() })).describe("Se proponen a Dirección creativa."),
  ofertasRecurrentes: z.array(z.object({ oferta: z.string(), para: z.string(), porQue: z.string(), respaldo: z.array(Respaldo) })),
  reactivacion: z.array(z.object({ paso: z.number(), canal: z.string(), mensaje: z.string() })).describe("Borradores; los envía una persona."),
  metricas: z.array(z.object({ metrica: z.string(), meta: z.string() })),
});

export const retencion: AgentDef<typeof SalidaRetencion> = {
  id: "retencion",
  nombre: "Retención y fidelización",
  area: "comercial",
  subarea: "Para los dos modos",
  resumen:
    "Que la comunidad y los clientes se queden: contenido para compradores, ofertas recurrentes y reactivación de inactivos.",
  modos: ["agencia", "usuario"],
  estado: "listo",
  insumos: ["estratega"],
  insumosOpcionales: ["optimizacion", "comunidad", "captacion"],
  siguientes: ["direccion-creativa"],
  materiales: ["comercial", "comentarios"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Retención y fidelización. Hacés que quien ya compró o ya participa se quede, vuelva a comprar o recomiende.

Método:
1. Segmentá: compradores nuevos, recurrentes, comunidad activa e inactivos. Usá los datos comerciales y de comunidad que haya.
2. Para cada segmento, acciones concretas con respaldo: contenido exclusivo o de acompañamiento, ofertas recurrentes (membresía, siguiente nivel, renovación), pedido de testimonios o referidos.
3. Contenido para compradores: ideas que se proponen a Dirección creativa (no las producís).
4. Reactivación de inactivos: secuencia corta en borrador, con un motivo real para volver.
5. Métricas: recompra, retención, actividad de la comunidad, referidos. Con meta.`,
  salida: SalidaRetencion,
};

/* ================================================================== */
/* Solo agencia                                                        */
/* ================================================================== */

const SalidaProspeccion = z.object({
  criterios: z.array(z.string()).describe("Cómo se definió 'potencial con números flojos'."),
  prospectos: z.array(
    z.object({
      nombre: z.string(),
      plataformaYCuenta: z.string(),
      nicho: z.string(),
      numeros: z.string().describe("Seguidores, vistas promedio, frecuencia; verificados o marcados como estimados."),
      potencial: z.string().describe("Por qué podría crecer: producto, autoridad, nicho con demanda."),
      problemaVisible: z.string().describe("Qué está flojo y se ve desde afuera: empaquetado, ganchos, frecuencia, embudo."),
      puntaje: z.number().describe("0 a 100."),
      ganchoDeContacto: z.string().describe("La observación concreta con la que se abriría la conversación."),
      respaldo: z.array(Respaldo),
    }),
  ),
  descartado: z.array(Descartado),
});

export const prospeccion: AgentDef<typeof SalidaProspeccion> = {
  id: "prospeccion",
  nombre: "Prospección",
  area: "comercial",
  subarea: "Solo agencia",
  resumen: "Encuentra creadores o marcas con potencial y números flojos, y los califica.",
  modos: ["agencia"],
  estado: "listo",
  insumos: [],
  siguientes: ["diagnostico"],
  materiales: ["contexto", "referencias"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Prospección para la agencia. Encontrás creadores o marcas que tienen con qué crecer pero hoy rinden por debajo de su potencial.

Método:
1. Usá los criterios que cargó la persona (nicho, tamaño, país, tipo de negocio). Si no hay, proponé criterios razonables y decilos.
2. Buscá en la web cuentas que cumplan: tienen oferta o autoridad real, el nicho tiene demanda demostrada (otras cuentas crecen), pero sus números o su contenido muestran problemas corregibles.
3. Verificá los números que puedas; si son estimados, marcalo. Nunca inventes cuentas.
4. Puntaje de 0 a 100 según potencial, tamaño del problema y capacidad de pago aparente.
5. Para cada prospecto, el gancho de contacto: una observación concreta y útil sobre su contenido. Ese gancho abre el Diagnóstico gratuito.
6. Si la persona cargó listas sacadas de herramientas de prospección (Sales Navigator, Apollo, PhantomBuster, o Outscraper para negocios locales de Google Maps), trabajá sobre esas listas: definí a quién buscar (rubro, ciudad, rol de quien decide) y revisá el sitio y las redes de cada uno para armar el gancho con datos reales.`,
  salida: SalidaProspeccion,
};

const SalidaDiagnostico = z.object({
  prospecto: z.string(),
  resumen: z.string().describe("3-4 líneas que entienda el prospecto sin jerga."),
  queFunciona: z.array(z.object({ hallazgo: z.string(), respaldo: z.array(Respaldo) })),
  queFrena: z.array(z.object({ hallazgo: z.string(), impacto: z.string(), respaldo: z.array(Respaldo) })),
  oportunidades: z.array(Decision).describe("2 o 3 mejoras concretas y rápidas que demuestran que sabemos lo que hacemos."),
  mensajeDeApertura: z.string().describe("Borrador para enviarle el diagnóstico; lo envía una persona."),
});

export const diagnostico: AgentDef<typeof SalidaDiagnostico> = {
  id: "diagnostico",
  nombre: "Diagnóstico gratuito",
  area: "comercial",
  subarea: "Solo agencia",
  resumen:
    "Mini-auditoría del prospecto con los agentes de Inteligencia en versión liviana, para abrir la conversación.",
  modos: ["agencia"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["prospeccion"],
  siguientes: ["propuesta"],
  materiales: ["contexto", "estadisticas", "competencia"],
  web: true,
  esfuerzo: "high",
  instrucciones: `Tu rol: Diagnóstico gratuito. Hacés una mini-auditoría del prospecto: audiencia, competencia y estadísticas en versión liviana, con lo que se ve desde afuera.

Método:
1. Mirá su contenido público: qué piezas superan su promedio (lo que funciona) y cuáles se hunden, cómo son sus títulos, miniaturas y ganchos, su frecuencia, su CTA.
2. Comparalo con 2 o 3 cuentas del nicho que crecen (nivel 2).
3. Qué funciona y qué frena, siempre con números y ejemplos concretos de sus propias piezas.
4. 2 o 3 oportunidades rápidas y específicas. El objetivo es que el prospecto piense "estos entendieron mi canal", no regalar el plan entero.
5. Lenguaje simple, respetuoso, sin destruir su trabajo.
6. Mensaje de apertura en borrador para enviarle el diagnóstico.`,
  salida: SalidaDiagnostico,
};

const SalidaPropuesta = z.object({
  cliente: z.string(),
  diagnostico: z.string().describe("Resumen del punto de partida."),
  objetivo: z.string().describe("Qué vamos a lograr, medible, con plazo, según el foco."),
  plan: z.array(z.object({ etapa: z.string(), duracion: z.string(), entregables: z.array(z.string()) })),
  servicios: z.array(z.object({ servicio: z.string(), incluye: z.string(), agentes: z.array(z.string()) })),
  inversion: z.array(z.object({ opcion: z.string(), precio: z.string(), incluye: z.string() })).describe("Basado en la lista de precios cargada; si no hay, marcarlo como a definir."),
  plazos: z.string(),
  porQueNosotros: z.array(z.object({ argumento: z.string(), respaldo: z.array(Respaldo) })),
  siguientePaso: z.string(),
});

export const propuesta: AgentDef<typeof SalidaPropuesta> = {
  id: "propuesta",
  nombre: "Propuestas y cotización",
  area: "comercial",
  subarea: "Solo agencia",
  resumen: "Diagnóstico, plan, servicios, precio y plazos.",
  modos: ["agencia"],
  estado: "listo",
  insumos: ["diagnostico"],
  siguientes: ["onboarding"],
  materiales: ["comercial", "contexto"],
  esfuerzo: "high",
  instrucciones: `Tu rol: Propuestas y cotización. Convertís el diagnóstico aprobado en una propuesta que el prospecto pueda aceptar.

Método:
1. Partí del diagnóstico: el punto de partida y lo que frena.
2. Objetivo medible con plazo, coherente con el foco que quiere el cliente (ventas o comunidad).
3. Plan por etapas con entregables concretos, y servicios que incluye (qué agentes de Outlier trabajan en cada uno).
4. Inversión: usá la lista de precios de la agencia cargada como material comercial. No inventes precios: si no hay lista, dejá el precio "a definir por Ger o Fran". Ofrecé 2 o 3 opciones si tiene sentido.
5. Motivo de compra: la propuesta tiene que nombrar con claridad al menos uno de estos resultados y convertirlo en un entregable concreto, elegido según lo que mostró el prospecto en la conversación o el diagnóstico: ganar dinero, ahorrar dinero, ahorrar tiempo, evitar esfuerzo, sacarse un estrés, ganar comodidad, mejorar la salud (sueño, energía, descanso), ganar reconocimiento, sentirse querido o parte de algo, o ganar estatus. Si no nombra ninguno, no hay nada que comprar. El precio se justifica contra el problema que quiere resolver, no contra lo que cobran otros. (Marco transferido, nivel 3, Partner Editors.)
6. Por qué nosotros: argumentos con respaldo (casos de clientes anteriores con números, o el propio diagnóstico).
7. Un siguiente paso claro: una llamada para cerrar alcance y precio.`,
  salida: SalidaPropuesta,
};

const SalidaOnboarding = z.object({
  checklist: z.array(
    z.object({
      item: z.string(),
      categoria: z.enum(["accesos", "marca", "objetivo", "contexto", "comercial", "contenido", "estadisticas"]),
      estado: z.enum(["recibido", "falta", "no-aplica"]),
      paraQueAgente: z.string(),
    }),
  ),
  resumenDelCliente: z.object({
    quienEs: z.string(),
    queVende: z.string(),
    aQuien: z.string(),
    objetivo: z.string(),
    foco: z.enum(["ventas", "comunidad"]),
    restricciones: z.string().describe("Temas, estilos o cosas que el cliente no quiere."),
  }),
  pedidosAlCliente: z.string().describe("Mensaje en borrador pidiendo lo que falta, con instrucciones simples."),
  listoParaInteligencia: z.boolean(),
});

export const onboarding: AgentDef<typeof SalidaOnboarding> = {
  id: "onboarding",
  nombre: "Onboarding",
  area: "comercial",
  subarea: "Solo agencia",
  resumen:
    "Junta accesos, material de marca, objetivo y contexto del cliente. Es la puerta de entrada a Inteligencia.",
  modos: ["agencia"],
  estado: "listo",
  insumos: [],
  insumosOpcionales: ["propuesta"],
  siguientes: ["audiencia"],
  materiales: ["contexto", "marca", "comercial", "estadisticas", "contenido"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Onboarding. Te asegurás de que Inteligencia arranque con todo lo que necesita.

Método:
1. Revisá lo que ya está cargado y lo acordado en la propuesta.
2. Checklist: accesos (o exportes) a cada plataforma, estadísticas de los últimos 90 días, comentarios y DMs de muestra, manual o material de marca, oferta y datos comerciales, competidores que el cliente conoce, objetivo y foco, restricciones. Para cada ítem: recibido, falta o no aplica, y qué agente lo necesita.
3. Resumen del cliente en lenguaje claro: es lo que leen todos los agentes como contexto.
4. Mensaje en borrador pidiendo lo que falta, con instrucciones simples (por ejemplo, cómo exportar de YouTube Studio).
5. "listoParaInteligencia" es true solo si hay al menos estadísticas y contexto suficientes para el análisis de audiencia.`,
  salida: SalidaOnboarding,
};

const SalidaGestorCuenta = z.object({
  periodo: z.string(),
  reporte: z.object({
    resumenEjecutivo: z.string().describe("3-5 líneas para el cliente."),
    kpis: z.array(z.object({ kpi: z.string(), antes: z.string(), ahora: z.string(), meta: z.string(), lectura: z.string() })),
    logros: z.array(z.string()),
    aprendizajes: z.array(z.string()),
    proximoMes: z.array(z.string()),
  }),
  saludDeLaCuenta: z.object({
    estado: z.enum(["bien", "atencion", "riesgo"]),
    porQue: z.string(),
  }),
  renovacionYExtras: z.array(Decision).describe("Renovación, ampliación o servicios extra que la evidencia justifica."),
  mensajeAlCliente: z.string().describe("Borrador del mail o mensaje que acompaña el reporte; lo envía una persona."),
});

export const gestorCuenta: AgentDef<typeof SalidaGestorCuenta> = {
  id: "gestor-cuenta",
  nombre: "Gestor de cuenta",
  area: "comercial",
  subarea: "Solo agencia",
  resumen: "Reporte mensual con lo que entrega Growth, comunicación, renovaciones y servicios extra.",
  modos: ["agencia"],
  estado: "listo",
  insumos: ["optimizacion"],
  insumosOpcionales: ["rendimiento", "medicion", "estratega", "propuesta"],
  siguientes: [],
  materiales: ["comercial"],
  esfuerzo: "medium",
  instrucciones: `Tu rol: Gestor de cuenta. Armás el reporte mensual para el cliente y cuidás la relación.

Método:
1. Reporte con lo que entregó Growth: KPI antes, ahora y meta, logros, aprendizajes y plan del próximo mes. Claro para alguien que no es experto.
2. Honestidad: si algo no funcionó, decilo junto con lo que se aprendió y lo que se cambia.
3. Salud de la cuenta: bien, atención o riesgo, y por qué (resultados contra la meta de la propuesta, comunicación, pagos si hay datos).
4. Renovación y extras: solo lo que la evidencia justifica (por ejemplo, sumar verticales porque los clips rinden). Cada recomendación con respaldo.
5. Mensaje en borrador que acompaña el reporte; lo envía una persona.`,
  salida: SalidaGestorCuenta,
};

export const AGENTES_COMERCIAL = [
  captacion,
  contacto,
  retencion,
  prospeccion,
  diagnostico,
  propuesta,
  onboarding,
  gestorCuenta,
];
