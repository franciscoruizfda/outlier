/**
 * Curvas de zoom de los presets de Ger, leídas de sus archivos .prfpset (efecto Transformar).
 * Cada curva va normalizada: velocidad de salida e influencia del primer keyframe, y velocidad de
 * llegada e influencia del segundo, como las guarda Premiere. La velocidad está en "recorrido total
 * por duración total", así sirve para cualquier escala y cualquier largo.
 */
export interface CurvaDeZoom {
  /** Nombre del preset en Premiere, para el marcador. Vacío si son keyframes a mano. */
  preset: string;
  /** Segundos que dura la subida en el preset. */
  rampa: number;
  velSalida: number;
  inflSalida: number;
  velLlegada: number;
  inflLlegada: number;
}

export const CURVAS_DE_ZOOM = {
  /** Dos keyframes con suavizado de entrada y salida (influencia 1/3, velocidad 0): 3u² − 2u³. Ger lo usa en 0,5 s. */
  suavizado: { preset: "", rampa: 0.5005, velSalida: 0, inflSalida: 1 / 3, velLlegada: 0, inflLlegada: 1 / 3 },
  /** Zoom out suave medido en las referencias de Ger (v12 de Pablo R1): 120 → 100 en 1,17 s, arranca despacio, pasa rápido por el medio y frena largo. Aproxima u²/(u²+0,4(1−u)²) con error menor al 1,5 %. Si enseguida viene un corte, rampa 0,75. */
  alejar: { preset: "", rampa: 1.1667, velSalida: 0, inflSalida: 0.39, velLlegada: 0, inflLlegada: 0.7 },
  /** "Zoom centro smooth" (y derecha / izquierda): 100 → 130 en 1,17 s, arranca fuerte y frena largo. */
  smooth: { preset: "Zoom centro smooth", rampa: 1.1667, velSalida: 0, inflSalida: 0.2839, velLlegada: 0.0341, inflLlegada: 1 },
  /** "Camera Zoom In": 100 → 115 en 2,87 s. */
  camara: { preset: "Camera Zoom In", rampa: 2.8695, velSalida: 0, inflSalida: 0.374, velLlegada: 0, inflLlegada: 0.9244 },
  /** Keyframes lineales. Ger lo usa largo: 20 puntos en 4,71 s, cortado por el fin de la toma. */
  lineal: { preset: "", rampa: 4.713, velSalida: 1, inflSalida: 1 / 6, velLlegada: 1, inflLlegada: 1 / 6 },
} as const satisfies Record<string, CurvaDeZoom>;
export type NombreDeCurva = keyof typeof CURVAS_DE_ZOOM;

/** Corrimiento de la imagen en "Zoom derecha / izquierda smooth", en fracción del ancho. */
export const CORRIMIENTO_LATERAL = 0.146;

/** Avance del zoom (0 a 1) cuando pasó la fracción `u` (0 a 1) de la subida. Bézier de Premiere. */
export function progresoDeZoom(curva: CurvaDeZoom, u: number): number {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const x1 = curva.inflSalida;
  const y1 = curva.velSalida * curva.inflSalida;
  const x2 = 1 - curva.inflLlegada;
  const y2 = 1 - curva.velLlegada * curva.inflLlegada;
  const bez = (s: number, p1: number, p2: number) => 3 * (1 - s) * (1 - s) * s * p1 + 3 * (1 - s) * s * s * p2 + s * s * s;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (bez(m, x1, x2) < u) lo = m;
    else hi = m;
  }
  return bez((lo + hi) / 2, y1, y2);
}

/**
 * Expresión de FFmpeg con el avance 0 a 1 de una subida que empieza en `inicio` y dura `rampa`.
 * `t` es la expresión del tiempo en segundos (la variable `t`, o una cuenta con el número de cuadro).
 */
export function expresionDeProgreso(curva: CurvaDeZoom, inicio: number, rampa: number, t = "t", tramos = 12): string {
  const r = (n: number) => Number(n.toFixed(4));
  // Una recta no necesita tramos.
  if (Math.abs(progresoDeZoom(curva, 0.25) - 0.25) < 1e-4 && Math.abs(progresoDeZoom(curva, 0.6) - 0.6) < 1e-4) return `clip((${t}-${r(inicio)})/${r(rampa)},0,1)`;
  // El suavizado de Premiere (influencia 1/3 y velocidad 0 en las dos puntas) tiene fórmula exacta.
  if (curva.velSalida === 0 && curva.velLlegada === 0 && Math.abs(curva.inflSalida - 1 / 3) < 1e-6 && Math.abs(curva.inflLlegada - 1 / 3) < 1e-6) {
    const u = `clip((${t}-${r(inicio)})/${r(rampa)},0,1)`;
    return `(3*pow(${u},2)-2*pow(${u},3))`;
  }
  const dt = rampa / tramos;
  const partes: string[] = [];
  for (let i = 0; i < tramos; i++) {
    const d = progresoDeZoom(curva, (i + 1) / tramos) - progresoDeZoom(curva, i / tramos);
    if (Math.abs(d) < 1e-5) continue;
    partes.push(`${r(d)}*clip((${t}-${r(inicio + i * dt)})/${r(dt)},0,1)`);
  }
  return `(${partes.join("+") || "0"})`;
}
