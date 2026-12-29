# Plan de edición (esquema)

El esquema exacto está en `bridge/src/plan.ts` (`PlanEdicion`); `guardar_plan` lo valida.

Tiempos:
- `entrada` / `salida`: segundos dentro del archivo fuente.
- `enLinea`, `desde`, `hasta`: segundos en la línea de tiempo final.
- La pista principal pega los `segmentos` en orden; no hace falta calcular su posición.
- `corteAudio` (segundos, en cada segmento salvo el primero) mueve solo el corte de audio con el anterior:
  positivo = corte en L, negativo = corte en J. El borrador y el XML de Premiere ya lo traen armado.

```json
{
  "formato": "vertical",
  "modo": "venta",
  "destino": "organico",
  "resolucion": { "ancho": 1080, "alto": 1920, "fps": 23.976 },
  "duracionObjetivo": 30,
  "gancho": {
    "descripcion": "Abre con la objeción más común del público",
    "primerosDosSegundos": "Primer plano con zoom 1.15 + texto '¿Todavía pagás de más?'"
  },
  "estructura": [
    { "nombre": "gancho", "desde": 0, "hasta": 2.5, "objetivo": "frenar el scroll" },
    { "nombre": "prueba", "desde": 2.5, "hasta": 22, "objetivo": "mostrar el resultado" },
    { "nombre": "cta", "desde": 22, "hasta": 30, "objetivo": "llevar al link" }
  ],
  "segmentos": [
    { "id": "s1", "fuente": "D:/Clientes/Acme/toma2.mp4", "entrada": 41.35, "salida": 43.9,
      "reencuadre": { "centroX": 0.46, "centroY": 0.45, "zoom": 1.15 }, "nota": "gancho" },
    { "id": "s2", "fuente": "D:/Clientes/Acme/toma3.mp4", "entrada": 12.1, "salida": 18.4,
      "corteAudio": -0.4, "nota": "corte en J: su voz entra 0,4 s antes que su imagen" }
  ],
  "broll": [
    { "fuente": "D:/Clientes/Acme/broll/local.mp4", "entrada": 3, "salida": 5, "enLinea": 6.2, "nota": "ilustra 'el local'" }
  ],
  "textos": [
    { "texto": "¿Todavía pagás de más?", "desde": 0, "hasta": 2.5, "estilo": "gancho", "mogrt": "Outlier Gancho 01" }
  ],
  "patrones": [
    { "tipo": 3, "desde": 2.1, "hasta": 4.6, "animacion": "alternada", "glow": true,
      "lineas": [
        { "texto": "todavía", "rol": "sub" },
        { "texto": "pagás de más", "rol": "clave", "tamano": 118 },
        { "texto": "en publicidad", "rol": "sub" }
      ] }
  ],
  "subtitulos": { "activar": true, "palabrasPorBloque": 3, "resaltar": [], "mayusculas": false, "fuente": "SF Pro Display", "tamano": 60 },
  "zooms": [ { "enLinea": 8.4, "duracion": 1.2, "escala": 1.2, "tipo": "corte" } ],
  "musica": [
    { "tema": "Nombre del tema", "link": "https://www.epidemicsound.com/track/...", "licencia": "Epidemic Sound Business",
      "desde": 0, "hasta": 30, "volumenDb": -22 }
  ],
  "sfx": [ { "descripcion": "whoosh corto en el cambio a prueba", "enLinea": 2.5 } ],
  "audio": { "pasaAltosHz": 55, "reduccionRuidoDb": 12, "compresor": true },
  "color": { "lut": "D:/Outlier/Memoria de edicion/recursos/LUTs/calido.cube", "brillo": 0.02, "contraste": 1.05, "saturacion": 1.1 },
  "motion": [
    { "id": "m1", "descripcion": "contador 0 a 50% que entra con la palabra", "composicion": "D:/Outlier/Trabajos/acme-reel-01/motion/contador",
      "archivoWebm": "D:/Outlier/Trabajos/acme-reel-01/motion/contador/renders/contador.webm", "enLinea": 9.1, "duracion": 1.5 }
  ],
  "leccionesAplicadas": ["lecciones/vertical/cortar-antes-del-cierre.md"],
  "referencias": ["referencias/vertical/acme-competidor-reel-ventas.md"],
  "decisiones": [
    {
      "decision": "Abrir con la frase de la objeción (min 0:41) en vez del saludo del guion",
      "porQue": "El público frío de ventas decide en 2 s; la objeción le habla directo",
      "respaldo": [
        { "nivel": 2, "fuente": "referencias/vertical/acme-competidor-reel-ventas.md",
          "datos": "Ese reel abre con la objeción y tiene 3,2x las vistas promedio de la cuenta",
          "adaptacion": "", "probarConExperimento": false }
      ]
    }
  ],
  "notas": "Idea sin respaldo para probar: versión con CTA a mitad del video."
}
```

Estilos de texto: `gancho` (arriba, grande), `enfasis` (centro, color), `cta` (caja), `titulo`, `dato` (número grande).

Audio, color y motion:
- `audio`: filtros de la voz en el borrador (pasa altos, reducción de ruido en dB, compresor). La sonoridad final
  siempre sale en -14 LUFS. Ver la skill `outlier-edicion-05-audio`.
- `color`: `brillo` (-1 a 1, 0 = igual), `contraste` y `saturacion` (1 = igual) y un `lut` `.cube` del inventario.
  Ver `outlier-edicion-07-color`.
- `motion`: composiciones de HyperFrames con fondo transparente. `render_motion` llena `archivoMov` (para Premiere,
  pista V3) y `archivoWebm` (para el borrador). Ver `outlier-edicion-09-textos-y-motion`.
