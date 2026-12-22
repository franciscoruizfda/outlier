# Marketing Skills en los agentes de Outlier

Las guías de `src/agents/marketing/` son una adaptación al español, resumida y ajustada a la salida de cada
agente, del paquete [Marketing Skills](https://github.com/coreyhaines31/marketingskills) de Corey Haines
(licencia MIT, versión `52e78c7`, 21/12/2026). No es una copia: se tomó el criterio útil para creadores y
marcas y se dejó afuera lo que es de software, pauta o sitios web.

## Cómo entran

- Van en `conocimiento`, al final del prompt de cada agente. En Inteligencia, después de la guía de Víctor Heras.
- Son criterio, no evidencia: no cuentan como respaldo. El rol, el foco, la ficha y la regla de respaldo mandan.
- No cambian el formato de salida, así que las entregas ya aprobadas se ven igual. Se notan en las corridas nuevas.
- Los números de las guías son referencias de terceros y así están presentados.

Para cambiar una guía se edita su constante `MKT_…`. Lo compartido (ganchos, "que no suene a IA", niveles de
conciencia) está en `comun.ts` y al cambiarlo cambia en todos los agentes que lo usan.

## Qué suma cada agente

| Agente | Skills de origen | Qué gana |
|---|---|---|
| Audiencia | customer-research, product-marketing | Leer comentarios por frecuencia e intensidad, nivel de confianza por fuentes, sesgos, cuatro fuerzas |
| Competencia | competitor-profiling, reverse-engineer-marketing | Tercio fuerte contra tercio débil, mínimos de muestra, observado contra inferido |
| Estadísticas | analytics, attribution, social | Cuentas verificadas, ventanas cerradas, ventas contadas una vez, métricas cada 1.000 |
| Formatos ganadores | reverse-engineer-marketing, social, video | Ficha para desarmar formatos y prueba de transferencia |
| Estratega | product-marketing, content-strategy, marketing-psychology | Diferencial comprobable, tono con límites, estado de los aprendizajes |
| Dirección creativa | content-strategy, ad-creative, marketing-psychology, copywriting | Aporte propio en una oración, puntaje de ideas, ganchos, persuasión honesta |
| Planificador | content-strategy, social, launch, events | Ritmo que sube de a poco, lugar para probar, lanzamientos |
| Títulos | ad-creative, copywriting, seo-audit | 10 opciones para entregar 3 a 5, control de promesa, ganchos |
| Guion horizontal | ad-creative, copywriting, video, ai-seo | Mapa de momentos, respuesta completa dicha, ganchos, sin tono de IA |
| Guion vertical | social, ad-creative, video, copywriting | Estructuras cortas, ganchos en tres capas, sin tono de IA |
| Reutilización | social, content-strategy, ad-creative | Seis tipos de momento para cortar, ganchos |
| Miniaturas | image, ad-creative, reverse-engineer-marketing | Variantes por idea y orden del prompt de imagen |
| RRSS | social, image, copy-editing | Cinco estructuras de carrusel y sus reglas |
| Branding | product-marketing | Valores con costo y manual que se revisa con sí o no |
| Copywriter | copywriting, copy-editing, social | Primera línea, siete vueltas de repaso, límites por red |
| Control de calidad | copy-editing, social, influencer-marketing | Qué buscar en cada criterio, datos sin fuente, publicidad declarada |
| Publicador | ai-seo, seo-audit, analytics, social | Descripción, capítulos, UTM sin duplicados |
| Medición | analytics, attribution | Comparar a la misma edad, descartar falsas alarmas |
| Rendimiento | attribution, ad-creative, ab-testing, social | Diagnóstico por etapa y qué se puede concluir |
| Experimentación | ab-testing | Hipótesis completa, muestra, pruebas posibles con poco volumen |
| Optimización | product-marketing, marketing-loops, content-strategy | Reglas activas, en observación o retiradas |
| Comunidad | community-marketing, social, public-relations | Señales de compra, rituales, niveles de crisis |
| Captación | offers, lead-magnets, cro, emails, sms | Oferta, recurso gratis, formulario, reglas de WhatsApp |
| Contacto | sales-enablement, cold-email, revops | Objeciones, tipos de respuesta, seguimientos |
| Retención | churn-prevention, referrals, community-marketing, onboarding, emails | Señales de baja, respuesta según motivo, recomendaciones |
| Prospección | prospecting, cold-email | Señales con fecha, puntaje, límites de datos |
| Diagnóstico | reverse-engineer-marketing, competitor-profiling, cold-email | Un freno principal, recorrido de alguien nuevo |
| Propuestas | offers, pricing, sales-enablement | Resumen con sus palabras, opciones por situación, dudas previstas |
| Onboarding | product-marketing, customer-research, onboarding | Preguntas que faltaban y pedidos más fáciles de contestar |
| Gestor de cuenta | churn-prevention, analytics, revops | Salud en cuatro señales y reporte que empieza por la respuesta |

Edición horizontal y vertical no se tocaron: son externos. Las 4 ideas de gancho que ya usa Edición están en
`GANCHOS` (`comun.ts`), para que Dirección, Títulos, Guion, Reutilización y Rendimiento trabajen con la misma regla:

1. Tres capas (lo que se ve, la primera frase, el texto en pantalla) y ninguna repite a otra.
2. Caída antes de los 3 segundos: se cambia el arranque. Antes del 15: el problema es lo que sigue al gancho.
3. Menú de arranques para variar.
4. Entre versiones de una pieza, lo primero que cambia es el gancho.

## Qué quedó afuera

- **Pauta, web y software:** ads, aso, conversion-tracking, directory-submissions, free-tools, link-building,
  paywalls, popups, programmatic-seo, schema, signup, site-architecture. Ningún agente hace ese trabajo hoy.
  `ads` y `conversion-tracking` son las primeras a mirar si se suma un agente de pauta.
- **Repiten lo que ya aportan otras:** competitors, marketing-council, marketing-ideas, marketing-plan.
- **Sin agente que lo use todavía:** co-marketing (colaboraciones con otras marcas o creadores).

## Licencia

```
MIT License

Copyright (c) 2025 Corey Haines

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
