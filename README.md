# Outlier

App de agentes de marketing de contenido para la agencia (Ger y Fran) y para usuarios finales.
Cada agente hace una parte del ciclo y entrega su trabajo **pendiente de aprobación**: el siguiente
no arranca hasta que una persona lo aprueba o lo devuelve con comentarios.

La lista de agentes sale del Figma de Mortal (bloque "Agentes · Versión 2").

## Cómo correrla

```bash
npm install
npm run dev                  # http://localhost:3000
```

Sin `DATABASE_URL` usa PGlite (Postgres embebido) en `./.data`, así no hace falta instalar nada.
Para producción se apunta `DATABASE_URL` a Supabase; las migraciones (`./drizzle`) se aplican solas.

## Quién razona: Claude con tu suscripción

La app no paga ninguna API. Cuando se corre un agente, la entrega queda **esperando a Claude** y
hay dos formas de resolverla:

1. **Skill de Outlier** (`.claude/skills/outlier/`): abrí Claude Code en esta carpeta y pedí
   *"procesá la cola de Outlier"*. Claude toma los trabajos de `GET /api/trabajos`, razona como
   cada agente y los devuelve con `POST /api/trabajos/{entregaId}`.
2. **A mano**: en la entrega, *Copiar prompt*, pegarlo en claude.ai y pegar la respuesta.

En los dos casos la app valida el formato y la regla de respaldo, y deja la entrega pendiente de
aprobación. Si algún día se quiere que corra solo, el código para la API de Anthropic está en
`src/engine/claude.ts` (se activa poniendo `razonamiento = 'api'` en el cliente).

Si la app se publica en internet, definí `OUTLIER_TOKEN` y `EDICION_TOKEN`: sin token, las rutas
`/api/*` solo aceptan pedidos desde la misma máquina.

## Publicarla en internet (Neon + Netlify)

Los datos van a una base Postgres en [Neon](https://neon.com) (plan gratis: 1 GB, se despierta sola) y la app
se publica en [Netlify](https://www.netlify.com) (plan gratis, permite uso comercial; cada publicación consume
créditos del mes).

1. **Neon:** crear un proyecto en la región AWS US East 2 (Ohio), cerca de donde Netlify corre la app.
   Copiar la *connection string* con pooling (la que tiene `-pooler` en el host).
2. **Pasar los datos locales (opcional):** frenar la app, poner `DATABASE_URL=<connection string>` en
   `.env.local` y correr `npm run pasar-a-la-nube`. Se puede repetir sin duplicar nada.
   Desde ese momento la app local también usa Neon.
3. **Netlify:** importar el repo desde GitHub (rama `main`) y cargar en *Environment variables*:
   `DATABASE_URL`, `OUTLIER_CLAVE` (clave de Ger y Fran), `OUTLIER_TOKEN` y `EDICION_TOKEN`
   (textos largos al azar). Netlify detecta Next.js solo. Las tablas se crean al primer arranque.
4. **Skill de la cola:** en la PC donde corre Claude, definir `OUTLIER_URL=https://<tu-sitio>.netlify.app`
   y el mismo `OUTLIER_TOKEN`.

## Quién ve qué

- **Ger y Fran** ven todo el proceso y son los únicos que aprueban o devuelven entregas de clientes de agencia.
  Con `OUTLIER_CLAVE` definida, la app pide ingresar (nombre + clave del equipo) y cada aprobación queda
  firmada con quien ingresó. Sin `OUTLIER_CLAVE` (uso local en tu PC) no pide ingreso, pero igual solo
  acepta Ger o Fran como aprobadores. **Antes de publicar la app en internet, definí `OUTLIER_CLAVE`.**
- **El cliente** entra con su link privado (`/portal/<link>`, se copia desde la página del cliente) y ve
  solo la última versión aprobada de cada agente: estrategia, guiones, videos, miniaturas, publicaciones,
  pruebas y reportes. No ve pendientes, devoluciones, comentarios, prompts, respaldos ni descartes.
  Comercial queda afuera, salvo el reporte del Gestor de cuenta. "Cambiar link" invalida el anterior.

## Cómo está armada

| Carpeta | Qué hay |
|---|---|
| `src/core/` | Tipos del dominio, la **regla de respaldo** (`evidencia.ts`: niveles 1, 2 y 3 y su validador) y la **ficha del cliente** que arma el Estratega (`ficha.ts`). |
| `src/agents/principios.ts` | Las reglas que comparten todos los agentes (van primero en el prompt). |
| `src/agents/<área>/` | Cada agente: qué recibe, a quién le pasa, su razonamiento (`instrucciones`) y la forma exacta de su salida (esquema Zod → salida estructurada de Claude). |
| `src/agents/marketing/` | Guías de oficio que se suman al final del pedido de cada agente (`conocimiento`): ganchos, títulos, copy, oferta, objeciones, pruebas, medición. Son criterio, no respaldo. De dónde salen y qué agente usa qué: `docs/conocimiento/marketing-skills.md`. |
| `src/agents/catalogo.ts` | Agentes del Figma que todavía no tienen razonamiento escrito: ya ocupan su lugar en el ciclo. |
| `src/agents/edicion/contrato.ts` | El enchufe para los agentes de Edición (ver abajo). |
| `src/engine/` | El motor: arma la entrada de cada agente con los insumos aprobados, corre a Claude, valida el respaldo y maneja aprobar/devolver. |
| `src/app/(equipo)/` | Interfaz del equipo (Next.js): inicio con lo pendiente, ficha de cada cliente con su ciclo y su material, vista de cada entrega, catálogo de agentes. |
| `src/app/portal/` | Vista del cliente: solo resultados aprobados. |
| `src/core/sesion.ts`, `src/proxy.ts` | Ingreso del equipo y protección de la app interna. |

### Reglas que impone el motor

- **Aprobación humana:** un agente solo corre si todos sus insumos tienen una entrega aprobada.
  Devolver exige comentarios, y la siguiente versión los recibe junto con la versión devuelta.
- **Respaldo:** toda decisión lleva `respaldo` con nivel, fuente y números; nivel 3 además explica la
  adaptación. Si una salida no cumple, queda en error y no llega a revisión.
- **Foco y ficha:** todos los agentes reciben el foco del cliente (ventas o comunidad) y la ficha
  aprobada del Estratega.

### El pedido de cada agente

`src/engine/prompt.ts` arma lo mismo para cualquier ejecutor: los principios, las instrucciones
del agente, su conocimiento de referencia, su entrada y el esquema JSON de su salida. Si el agente usa la web (`web: true`), el
pedido lo indica.

## Edición (agentes externos)

Edición horizontal y Edición vertical se desarrollan por fuera (carpetas `/editing` y `/bridge`).
Se conectan por una cola HTTP; el detalle está en `src/agents/edicion/contrato.ts`:

1. En la app se aprueba el guion y se aprieta **Enviar a edición** → entrega en "corriendo".
2. El puente pide trabajos: `GET /api/edicion/trabajos?formato=horizontal|vertical`
3. Al terminar entrega: `POST /api/edicion/trabajos/{entregaId}` con `SalidaEdicion`
   (`videoUrl`, `proyectoUrl`, `duracionSegundos`, `notasDeEdicion`, `decisiones[]` con respaldo,
   `marcas[]`, `musica[]`) o `{ "error": "motivo" }`.
4. Queda pendiente de aprobación como cualquier otra entrega.

Autenticación: `Authorization: Bearer $EDICION_TOKEN` (en local sin token, solo desde la misma máquina).

## Estado

Los 32 agentes del Figma están definidos. 30 tienen su razonamiento escrito; los 2 de Edición son externos.

| Área | Agentes | Archivo |
|---|---|---|
| Comercial y clientes | Prospección, Diagnóstico, Propuestas, Onboarding (solo agencia); Captación, Contacto, Retención (los dos modos); Gestor de cuenta (solo agencia) | `src/agents/comercial/` |
| Inteligencia y estrategia | Audiencia, Competencia, Estadísticas, Tendencias, Estratega | `src/agents/inteligencia/` |
| Producción creativa | Dirección creativa, Planificador, Títulos, Guion horizontal y vertical, Reutilización, Miniaturas, RRSS, Branding, Copywriter, Control de calidad | `src/agents/produccion/` |
| Publicación y Growth | Publicador, Medición, Rendimiento, Experimentación, Optimización, Comunidad | `src/agents/publicacion-growth/` |
| Edición | Horizontal y vertical (externos) | `src/agents/edicion/contrato.ts` |

Pendiente:
- Probar cada agente con casos reales y ajustar prompts.
- Login (hoy cualquiera con acceso a la app puede aprobar).
- Que Dirección creativa revise el trabajo de cada subárea antes de que llegue a Ger o Fran (hoy la revisión humana es directa).
- Trabajar por pieza (hoy cada agente entrega un lote por período).
- Conexión directa con las APIs de YouTube / Instagram / TikTok (hoy las estadísticas se pegan como material).
