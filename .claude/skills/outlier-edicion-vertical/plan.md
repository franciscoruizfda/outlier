# Plan de edición (esquema)

El esquema exacto está en `bridge/src/plan.ts` (`PlanEdicion`); `guardar_plan` lo valida.

Tiempos:
- `entrada` / `salida`: segundos dentro del archivo fuente.
- `enLinea`, `desde`, `hasta`: segundos en la línea de tiempo final.
- La pista principal pega los `segmentos` en orden; no hace falta calcular su posición.

```json
{
  "formato": "vertical",
  "modo": "venta",
  "resolucion": { "ancho": 1080, "alto": 1920, "fps": 30 },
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
      "reencuadre": { "centroX": 0.46, "centroY": 0.45, "zoom": 1.15 }, "nota": "gancho" }
  ],
  "broll": [
    { "fuente": "D:/Clientes/Acme/broll/local.mp4", "entrada": 3, "salida": 5, "enLinea": 6.2, "nota": "ilustra 'el local'" }
  ],
  "textos": [
    { "texto": "¿Todavía pagás de más?", "desde": 0, "hasta": 2.5, "estilo": "gancho", "mogrt": "Outlier Gancho 01" }
  ],
  "subtitulos": { "activar": true, "palabrasPorBloque": 3, "resaltar": ["gratis", "50%"], "mayusculas": true },
  "zooms": [ { "enLinea": 8.4, "duracion": 1.2, "escala": 1.2, "tipo": "corte" } ],
  "musica": [
    { "tema": "Nombre del tema", "link": "https://www.epidemicsound.com/track/...", "licencia": "Epidemic Sound Business",
      "desde": 0, "hasta": 30, "volumenDb": -22 }
  ],
  "sfx": [ { "descripcion": "whoosh corto en el cambio a prueba", "enLinea": 2.5 } ],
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
