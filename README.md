# Outlier

App de agentes de marketing de contenido para la agencia (Ger y Fran) y para usuarios finales.
Cada agente hace una parte del ciclo y entrega su trabajo **pendiente de aprobación**: el siguiente
no arranca hasta que una persona lo aprueba o lo devuelve con comentarios.

La lista de agentes sale del Figma de Mortal (bloque "Agentes · Versión 2").

## Cómo correrla

```bash
npm install
ant auth login               # o poner ANTHROPIC_API_KEY en .env.local
npm run dev                  # http://localhost:3000
```

Los agentes usan Claude por la API de Anthropic, que se paga por uso desde la consola
(platform.claude.com), aparte de la suscripción de claude.ai. `ant auth login` abre el navegador
y deja la sesión guardada; la app la toma sola, sin copiar claves.

> Si Claude Code te avisa que su `/login` está por vencer o venció, corré `/login` antes de seguir:
> si no, Claude Code puede pasarse a esta sesión de la consola sin preguntar y cobrarle la conversación.

Sin `DATABASE_URL` usa PGlite (Postgres embebido) en `./.data`, así no hace falta instalar nada.
Para producción se apunta `DATABASE_URL` a Supabase; las migraciones (`./drizzle`) se aplican solas.

## Cómo está armada

| Carpeta | Qué hay |
|---|---|
| `src/core/` | Tipos del dominio, la **regla de respaldo** (`evidencia.ts`: niveles 1, 2 y 3 y su validador) y la **ficha del cliente** que arma el Estratega (`ficha.ts`). |
| `src/agents/principios.ts` | Las reglas que comparten todos los agentes (van primero en el prompt). |
| `src/agents/<área>/` | Cada agente: qué recibe, a quién le pasa, su razonamiento (`instrucciones`) y la forma exacta de su salida (esquema Zod → salida estructurada de Claude). |
| `src/agents/catalogo.ts` | Agentes del Figma que todavía no tienen razonamiento escrito: ya ocupan su lugar en el ciclo. |
| `src/agents/edicion/contrato.ts` | El enchufe para los agentes de Edición (ver abajo). |
| `src/engine/` | El motor: arma la entrada de cada agente con los insumos aprobados, corre a Claude, valida el respaldo y maneja aprobar/devolver. |
| `src/app/` | Interfaz (Next.js): inicio con lo pendiente, ficha de cada cliente con su ciclo y su material, vista de cada entrega, catálogo de agentes. |

### Reglas que impone el motor

- **Aprobación humana:** un agente solo corre si todos sus insumos tienen una entrega aprobada.
  Devolver exige comentarios, y la siguiente versión los recibe junto con la versión devuelta.
- **Respaldo:** toda decisión lleva `respaldo` con nivel, fuente y números; nivel 3 además explica la
  adaptación. Si una salida no cumple, queda en error y no llega a revisión.
- **Foco y ficha:** todos los agentes reciben el foco del cliente (ventas o comunidad) y la ficha
  aprobada del Estratega.

### Modelo

Todos los agentes usan `claude-opus-5-5` con pensamiento adaptativo, salida estructurada y el
respaldo automático de modelo ante rechazos (`fallbacks: "default"`). Cada agente define su
esfuerzo (`esfuerzo`) y, si hace falta, búsqueda web (`web: true`). Se puede cambiar el modelo por
agente con `modelo`.

## Edición (agentes externos)

Edición horizontal y Edición vertical se desarrollan por fuera (carpetas `/editing` y `/bridge`).
Se conectan por una cola HTTP; el detalle está en `src/agents/edicion/contrato.ts`:

1. En la app se aprueba el guion y se aprieta **Enviar a edición** → entrega en "corriendo".
2. El puente pide trabajos: `GET /api/edicion/trabajos?formato=horizontal|vertical`
3. Al terminar entrega: `POST /api/edicion/trabajos/{entregaId}` con `SalidaEdicion`
   (`videoUrl`, `proyectoUrl`, `duracionSegundos`, `notasDeEdicion`, `decisiones[]` con respaldo,
   `marcas[]`, `musica[]`) o `{ "error": "motivo" }`.
4. Queda pendiente de aprobación como cualquier otra entrega.

Autenticación: `Authorization: Bearer $EDICION_TOKEN`.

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
- Probar cada agente con casos reales y ajustar prompts (hace falta `ANTHROPIC_API_KEY`).
- Login (hoy cualquiera con acceso a la app puede aprobar).
- Que Dirección creativa revise el trabajo de cada subárea antes de que llegue a Ger o Fran (hoy la revisión humana es directa).
- Trabajar por pieza (hoy cada agente entrega un lote por período).
- Conexión directa con las APIs de YouTube / Instagram / TikTok (hoy las estadísticas se pegan como material).
