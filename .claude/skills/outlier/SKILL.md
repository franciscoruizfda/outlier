---
name: outlier
description: Procesa la cola de trabajos de la app Outlier: razona como cada agente (Inteligencia, Producción, Publicación, Growth, Comercial) y devuelve sus entregas a la app. Usar cuando piden "procesá la cola de Outlier", "corré los agentes de Outlier" o similar.
---

# Cola de Outlier

Outlier es la app de agentes de marketing de contenido. La app no llama a ninguna API de modelos:
cuando un agente tiene que trabajar, deja la entrega "esperando a Claude" en una cola. Vos sos
quien razona, con la suscripción de la persona, y devolvés el resultado. La app lo valida y lo
deja **pendiente de aprobación** para que lo revise una persona (Ger, Fran o el usuario).

## Conexión

- URL de la app: `$OUTLIER_URL` si está definida; si no, `http://localhost:3000`.
- Si está definido `$OUTLIER_TOKEN`, mandá `Authorization: Bearer $OUTLIER_TOKEN` en cada pedido.
  En local sin token la app acepta pedidos desde la misma máquina.

## Pasos

1. Pedí los trabajos:
   ```bash
   curl -s "${OUTLIER_URL:-http://localhost:3000}/api/trabajos" ${OUTLIER_TOKEN:+-H "Authorization: Bearer $OUTLIER_TOKEN"} > /tmp/outlier-trabajos.json
   ```
   Si la app no responde, decile a la persona que la levante con `npm run dev` en la carpeta del
   proyecto y pará. Si la lista está vacía, decí que no hay trabajos y terminá.

2. Para cada trabajo, de a uno y en el orden en que vienen. Cada trabajo tiene:
   - `entregaId`, `agente` (`id`, `nombre`), `version`
   - `sistema`: los principios de Outlier más las instrucciones de ese agente. **Es tu rol para
     este trabajo**: seguilo al pie de la letra, incluida la regla de respaldo (niveles 1, 2 y 3,
     nunca inventar números, cuentas ni casos).
   - `mensaje`: la entrada (cliente, foco, ficha del Estratega, insumos aprobados, material,
     indicaciones y, si la versión anterior se devolvió, los comentarios a corregir).
   - `esquema`: el JSON Schema exacto de la salida.
   - `usaWeb`: si es `true`, buscá en la web para encontrar casos con números.
   - `tipo`: `entrega` es el trabajo del agente en el ciclo. `consulta` es un mensaje que Ger o
     Fran le mandaron por el chat de ese agente (`pedidoDeLaPersona` en el mensaje): respondé
     exactamente eso, desde el rol del agente, usando su última entrega y la conversación anterior.
     La salida de una consulta es corta: `titulo`, `respuesta` (texto con listas y **negritas**) y
     `usoDeLaBiblioteca`.

   El mensaje trae `bibliotecaDelCliente`: un índice de todo lo aprobado por los demás agentes y
   de los recursos cargados, con un extracto de cada uno. Si para este trabajo necesitás el
   contenido completo de algo del índice, pedilo y usalo:
   ```bash
   curl -s "${OUTLIER_URL:-http://localhost:3000}/api/biblioteca/<id>" ${OUTLIER_TOKEN:+-H "Authorization: Bearer $OUTLIER_TOKEN"}
   ```

   Razoná el trabajo completo como ese agente y escribí la salida en un archivo JSON que cumpla
   el esquema: todos los campos requeridos, sin campos extra, con los enums exactos. Los textos
   van en español rioplatense.

3. Antes de enviar, revisá vos mismo que cada objeto con `respaldo` tenga al menos un respaldo
   con `titulo` (el título exacto del video), `creador`, `link` y `datos` (los números, en pocas
   palabras), y que los de nivel 3 expliquen la `adaptacion`. Escribí corto: descripciones de una o
   dos oraciones. Si algo no tiene
   respaldo, sacalo y ponelo en `descartado` (si el esquema lo tiene). En Competencia y Tendencias
   el respaldo es de otras cuentas (nivel 2 o 3): la app rechaza respaldos nivel 1. Los agentes de
   Inteligencia solo analizan: no proponen ideas de contenido, eso lo hace Dirección creativa. Si el
   `sistema` trae una GUÍA DE REFERENCIA (por ejemplo la de Víctor Heras), seguila como criterio de
   método, pero nunca la cites como respaldo: el respaldo sigue siendo una pieza real con números.

4. Enviá la salida:
   ```bash
   jq -n --slurpfile s /tmp/outlier-salida.json '{salida: $s[0], origen: "skill de Outlier"}' > /tmp/outlier-envio.json
   curl -s -X POST "${OUTLIER_URL:-http://localhost:3000}/api/trabajos/<entregaId>" \
     -H 'content-type: application/json' ${OUTLIER_TOKEN:+-H "Authorization: Bearer $OUTLIER_TOKEN"} \
     --data @/tmp/outlier-envio.json
   ```
   - `200 {"estado":"pendiente"}`: listo, queda para aprobación.
   - `200 {"estado":"error", "problemas": [...]}`: no pasó la regla de respaldo. Ya no se puede
     reenviar esa entrega; avisale a la persona qué faltó para que la corra de nuevo.
   - `400` con `detalle`: no cumple el esquema. Corregí exactamente lo que dice y reenviá una vez.
   - `409`: la entrega ya no está esperando (alguien la resolvió a mano). Seguí con la siguiente.

5. Al terminar, resumí en pocas líneas: qué agentes trabajaste, para qué cliente, y que están
   pendientes de aprobación en la app (con el link `/clientes/<id>/entregas/<entregaId>` si lo
   sabés).

## Reglas

- No apruebes ni devuelvas entregas: eso lo hace siempre una persona en la app.
- No cambies el código de la app para que una salida pase la validación.
- Un trabajo por vez: terminá y enviá uno antes de empezar el siguiente.
