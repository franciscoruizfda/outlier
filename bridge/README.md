# Puente de edición de Outlier

Servidor MCP que corre en la PC de edición. Lo usa Claude Code (con la suscripción de Claude, sin API aparte)
a través de las skills `outlier-edicion-vertical` (el director), una skill por paso de la edición
(`outlier-edicion-01-referencia` a `outlier-edicion-13-entrega-y-correcciones`) y `outlier-memoria-edicion`
(todas en `.claude/skills/`).

```
Outlier (app)  ── cola HTTP /api/edicion/trabajos ──>  Claude Code en la PC de edición
                                                        ├─ skill outlier-edicion-vertical (criterio, flujo, rúbrica)
                                                        └─ MCP outlier-edicion (este paquete)
                                                             ├─ FFmpeg + Whisper: análisis y borrador
                                                             ├─ XML de secuencia + SRT para Premiere
                                                             └─ Memoria de edición (carpeta de markdown)
```

## Qué hace

| Herramienta | Para qué |
| --- | --- |
| `trabajos_pendientes`, `trabajo_ver` | Trae los trabajos de la cola de Outlier |
| `analizar_material` | Duración, formato, cambios de plano, silencios, sonoridad (LUFS), transcripción palabra por palabra, muletillas |
| `ver_fotogramas` | Fotogramas para que el agente vea las tomas |
| `guardar_plan` | Valida el plan de edición (`src/plan.ts`) |
| `renderizar_borrador` | Subtítulos `.ass`/`.srt`, `secuencia-premiere.xml` y borrador `.mp4` (GPU NVIDIA si hay), con limpieza de voz, color/LUT y motion |
| `hoja_de_contactos` | Varios cuadros de un tramo en una sola imagen (gancho, cambios de tramo) |
| `analizar_musica` | Graves, medios (zona de la voz) y agudos, choque con la voz, BPM, rítmica o ambiental, tonalidad estimada y LUFS de un tema o de toda la biblioteca, con filtros |
| `preparar_proyecto` | Carpeta del proyecto con la plantilla de Ger (raíz con el nombre del cliente, MEDIA, PROYECTOS, RENDERS) y R1…Rn por video |
| `copiar_a_proyecto` | Copia cada recurso usado a su carpeta y a la R del video |
| `guias_zona_segura` | Guías PNG transparentes de zona segura (orgánico y anuncio) para Premiere |
| `render_motion` | Renderiza una composición de HyperFrames con fondo transparente (MOV ProRes 4444 para Premiere, WebM para el borrador) |
| `entregar`, `reportar_error` | Devuelve el resultado a Outlier (pendiente de aprobación) |
| `memoria_*` | Memoria de edición: bandeja, referencias, formación, recursos, lecciones |

## Instalación en Windows

1. Node.js 22 o más nuevo, FFmpeg en el PATH y Python 3.11 con `pip install whisper-ctranslate2`
   (usa la placa NVIDIA con CUDA; si falla, `WHISPER_DISPOSITIVO=cpu`).
2. En esta carpeta: `npm install`.
3. Copiá `.env.example` como `.env` y completalo (carpetas en D:, URL y token de Outlier).
4. Abrí Claude Code en la raíz del repo: `.mcp.json` registra el servidor `outlier-edicion`.
5. Pedile a Claude: "prepará la memoria de edición" y después "editá este reel: D:/Clientes/...".

## Premiere

Archivo > Importar > `secuencia-premiere.xml` crea la secuencia 1080x1920 con los cortes (V1), el B-roll (V2),
la voz (A1), la música descargada (A2) y marcadores con tramos, textos y MOGRT sugerido, zooms, reencuadres,
SFX y temas a bajar. Los subtítulos entran con Archivo > Importar > `subtitulos.srt`.

Próximo paso (etapa 2): plugin UXP de Premiere para insertar MOGRTs, aplicar reencuadres y zooms y exportar con
Media Encoder sin tocar nada a mano.

## Pruebas

`npm test` (incluye un render real con FFmpeg) y `npm run typecheck`.
