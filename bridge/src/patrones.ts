/**
 * PATRONES DE TEXTO DE GER, DIBUJADOS CON LAS MEDIDAS REALES DE SUS FUENTES.
 * Reglas (tutoriales y correcciones de Ger): la clave se agranda hasta casi tocar el margen, las subpalabras van
 * en 50 Regular, la ruptura en Garamond va un poco más chica; las líneas se apilan pegadas pero sin tocarse
 * (se mide letra por letra, no por la caja de la línea) y los bordes se alinean por la tinta de la clave.
 * La animación se escribe cuadro por cuadro, con el recorrido y los tiempos de sus presets y frenado suave.
 * Necesita las fuentes (recursos/fuentes); sin ellas el borrador usa la versión estimada de subtitulos.ts.
 */
import { zonaSegura } from "./zonas.ts";
import type { Tipografia, FuenteTexto } from "./tipografia.ts";
import { FUENTE_POR_ROL, TAMANO_POR_ROL, TAMANO_MAXIMO_CLAVE, type Patron, type PlanEdicion } from "./plan.ts";

type Caja = [number, number, number, number];

export interface LineaFina {
  texto: string;
  rol: "sub" | "clave" | "ruptura";
  fuente: FuenteTexto;
  /** Tamaño como en Premiere (em), ya en px del cuadro. */
  tamano: number;
  /** Origen del texto (x) y línea de base (y). */
  x: number;
  y: number;
  /** Caja de tinta en el cuadro: izquierda, arriba, derecha, abajo. */
  tinta: Caja;
}

const NOMBRE_ASS: Record<FuenteTexto, { nombre: string; negrita: 0 | 1; cursiva: 0 | 1 }> = {
  "sf-regular": { nombre: "SF Pro Display", negrita: 0, cursiva: 0 },
  "sf-bold": { nombre: "SF Pro Display", negrita: 1, cursiva: 0 },
  "garamond-italic": { nombre: "Apple Garamond", negrita: 0, cursiva: 1 },
};

const limites = (c: Caja[]): Caja => [
  Math.min(...c.map((b) => b[0])),
  Math.min(...c.map((b) => b[1])),
  Math.max(...c.map((b) => b[2])),
  Math.max(...c.map((b) => b[3])),
];

/** true si la tipografía tiene las letras reales de todas las fuentes que usa el patrón. */
/** Aire entre una línea chica y la ruptura que va debajo, en px a 1920 de alto. */
export const AIRE_RUPTURA = 3;
/** Aire entre dos líneas cuando se mide por la silueta real de las letras. A confirmar por Ger: en sus capturas a veces se rozan. */
export const AIRE_ACOPLE = 8;

export function sePuedeMedir(pt: Patron, tipo: Tipografia): boolean {
  if (!tipo.cajas || !tipo.metricas) return false;
  return pt.lineas.every((l) => {
    const f = l.fuente ?? FUENTE_POR_ROL[l.rol];
    return tipo.metricas!(f) !== null && (tipo.cajas!(l.mayusculas ? l.texto.toUpperCase() : l.texto, f, 100)?.length ?? 0) > 0;
  });
}

/** Tamaños y posiciones de cada línea del patrón, midiendo la tinta letra por letra. */
export function ubicarPatronFino(pt: Patron, ancho: number, alto: number, destino: PlanEdicion["destino"], tipo: Tipografia): LineaFina[] {
  const k = alto / 1920;
  const z = zonaSegura(ancho, alto, destino);
  const cx = ancho / 2;
  // Ancho útil simétrico respecto del centro del cuadro, sin salir de la zona segura (orgánico: 140 a 940).
  const util = 2 * Math.min(cx - z.izquierda, cx - z.derecha);
  const cajas = (texto: string, fuente: FuenteTexto, tamano: number) => tipo.cajas!(texto, fuente, tamano) as Caja[];
  const anchoTinta = (texto: string, fuente: FuenteTexto) => {
    const b = limites(cajas(texto, fuente, 100));
    return Math.max(b[2] - b[0], 1);
  };
  const base = pt.lineas.map((l) => ({
    texto: l.mayusculas ? l.texto.toUpperCase() : l.texto,
    rol: l.rol,
    fuente: (l.fuente ?? FUENTE_POR_ROL[l.rol]) as FuenteTexto,
    pedido: l.tamano,
    dx: l.dx ?? 0,
  }));
  const iClave = base.findIndex((l) => l.rol === "clave");
  const clave = base[iClave];
  const tamClave = clave.pedido !== undefined ? clave.pedido * k : Math.floor(Math.min(TAMANO_MAXIMO_CLAVE * k, (100 * util) / anchoTinta(clave.texto, clave.fuente)));
  const lineas = base.map((l) => {
    const tamano =
      l.pedido !== undefined ? l.pedido * k
      : l.rol === "clave" ? tamClave
      // Ruptura: parecida a la clave de un patrón de 3 pero un poco más chica, nunca más grande que su clave.
      : l.rol === "ruptura" ? Math.floor(Math.min(112 * k, tamClave * 0.92, (100 * util * 0.8) / anchoTinta(l.texto, l.fuente)))
      : TAMANO_POR_ROL.sub * k;
    const c = cajas(l.texto, l.fuente, tamano);
    return { ...l, tamano, c, b: limites(c), p: tipo.perfil?.(l.texto, l.fuente, tamano) ?? null, x: 0, y: 0 };
  });
  // Horizontal: la clave centrada por su tinta; las demás, contra sus bordes.
  const lc = lineas[iClave];
  lc.x = cx - (lc.b[2] - lc.b[0]) / 2 - lc.b[0];
  const izq = lc.x + lc.b[0];
  const der = lc.x + lc.b[2];
  // Letras de la clave que bajan de la línea de base (q, p, g, j, y): una línea chica que va debajo no se
  // alinea con ellas sino que arranca donde terminan, pegada bajo el resto de la palabra (corrección de Ger
  // en "quedate / porque este video": el texto chico empieza a la derecha del palo de la q).
  const fondos = lc.c.map((g) => g[3]).sort((p, q) => p - q);
  const baseClave = fondos[Math.floor(fondos.length / 2)] ?? 0;
  const baja = (g: Caja) => g[3] > baseClave + lc.tamano * 0.08;
  let izqBajo = izq;
  for (const g of lc.c) {
    if (!baja(g)) break;
    izqBajo = lc.x + g[2] + 6 * k;
  }
  let derBajo = der;
  for (const g of [...lc.c].reverse()) {
    if (!baja(g)) break;
    derBajo = lc.x + g[0] - 6 * k;
  }
  // Lo mismo hacia arriba (corrección de Ger en "vienen / las ganas de la"): una línea chica que va arriba de
  // una clave que empieza o termina con una letra alta (l, d, b, h, t) no va encima de esa letra sino al lado,
  // acoplada sobre las letras bajas.
  const topes = lc.c.map((g) => g[1]).sort((p, q) => p - q);
  const altoDeX = topes[Math.floor(topes.length / 2)] ?? 0;
  const sube = (g: Caja) => g[1] < altoDeX - lc.tamano * 0.08;
  let izqAlto = izq;
  for (const g of lc.c) {
    if (!sube(g)) break;
    izqAlto = lc.x + g[2] + 6 * k;
  }
  let derAlto = der;
  for (const g of [...lc.c].reverse()) {
    if (!sube(g)) break;
    derAlto = lc.x + g[0] - 6 * k;
  }
  const centrada = (l: (typeof lineas)[number]) => cx - (l.b[0] + l.b[2]) / 2;
  const fija: boolean[] = [];
  lineas.forEach((l, i) => {
    if (i === iClave) return;
    const debajo = i > iClave;
    // "auto" debajo de una clave que empieza (o termina) con una letra que baja: al lado de esa letra, como "quedate".
    const a = pt.tipo !== 2 ? (i < iClave ? "izquierda" : "derecha")
      : pt.alinea === "auto" && debajo && izqBajo > izq ? "izquierda"
      : pt.alinea === "auto" && debajo && derBajo < der ? "derecha"
      : pt.alinea;
    fija[i] = a !== "auto" && a !== "centro";
    const anchoL = l.b[2] - l.b[0];
    // Solo se corre al lado de la letra alta o baja si la línea sigue entrando dentro del ancho de la clave.
    // La regla de la letra alta vale en patrones de 3 y 4 (lo que corrigió Ger); los de 2 ya aprobados no se mueven.
    const alta = pt.tipo !== 2;
    const bordeIzq = debajo ? izqBajo : alta && izqAlto + anchoL <= der ? izqAlto : izq;
    const bordeDer = debajo ? derBajo : alta && derAlto - anchoL >= izq ? derAlto : der;
    l.x = (a === "izquierda" ? bordeIzq - l.b[0] : a === "derecha" ? bordeDer - l.b[2] : centrada(l)) + l.dx * k;
  });
  // Vertical: cada línea baja hasta quedar a un aire fijo de lo que tiene encima. Con la silueta real de las
  // letras (columna por columna) las líneas se acoplan: una línea chica entra en el hueco entre dos letras altas
  // y el punto de una j pasa entre dos letras que bajan. Sin silueta se mide por la caja de cada letra.
  const apilar = () => {
    lineas.forEach((l, i) => {
      if (!i) { l.y = 0; return; }
      let y = -1e9;
      for (let j = 0; j < i; j++) {
        const q = lineas[j];
        const pegada = l.rol === "ruptura" && q.rol === "sub";
        if (l.p && q.p) {
          const hueco = (pegada ? AIRE_RUPTURA : AIRE_ACOPLE) * k;
          const g = Math.ceil(hueco);
          const corre = Math.round(l.x + l.p.desde - (q.x + q.p.desde));
          for (let c = 0; c < l.p.arriba.length; c++) {
            const tope = l.p.arriba[c];
            if (tope === Infinity) continue;
            let fondo = -Infinity;
            for (let d = Math.max(0, c + corre - g); d <= Math.min(q.p.abajo.length - 1, c + corre + g); d++) if (q.p.abajo[d] > fondo) fondo = q.p.abajo[d];
            if (fondo > -Infinity) y = Math.max(y, q.y + fondo + hueco - tope);
          }
        } else {
          const hueco = pegada ? AIRE_RUPTURA * k : 9 * k;
          for (const a of q.c) for (const b of l.c) if (a[2] + q.x + 6 * k > b[0] + l.x && b[2] + l.x + 6 * k > a[0] + q.x) y = Math.max(y, q.y + a[3] + hueco - b[1]);
        }
      }
      const previa = lineas[i - 1];
      l.y = Math.max(y, previa.y + Math.min(l.tamano, previa.tamano) * (l.rol === "ruptura" ? 0.4 : 0.55));
    });
  };
  // Patrón de 2 sin alineación pedida: la línea chica va centrada, salvo que corrida a un costado se acople
  // bastante más contra la clave (15 px o más); ahí va al lugar más cercano al centro donde entra casi al máximo.
  if (pt.tipo === 2 && pt.alinea === "auto" && lineas.length === 2 && lineas.every((l) => l.p) && !fija[1 - iClave] && !lineas[1 - iClave].dx) {
    const l = lineas[1 - iClave];
    const desde = izq - l.b[0];
    const hasta = der - l.b[2];
    const medio = centrada(l);
    const altura = (x: number) => { l.x = x; apilar(); return lineas[1].y; };
    const enElCentro = altura(medio);
    let mejor = enElCentro;
    const pruebas: [number, number][] = [];
    for (let x = desde; x <= hasta; x += 2 * k) { const y = altura(x); pruebas.push([x, y]); if (y < mejor) mejor = y; }
    l.x = medio;
    if (enElCentro - mejor >= 15 * k) {
      const buenas = pruebas.filter(([, y]) => y <= mejor + k).sort((p, q) => Math.abs(p[0] - medio) - Math.abs(q[0] - medio));
      l.x = buenas[0][0];
    }
  }
  apilar();
  const arriba = Math.min(...lineas.map((l) => l.y + l.b[1]));
  const abajo = Math.max(...lineas.map((l) => l.y + l.b[3]));
  const margen = 22 * k;
  const dy =
    (pt.posicion === "arriba" ? z.arriba + margen - arriba
    : pt.posicion === "centro" ? alto / 2 - (arriba + abajo) / 2
    : alto - z.abajo - margen - abajo) + (pt.dy ?? 0) * k;
  return lineas.map((l) => ({
    texto: l.texto,
    rol: l.rol,
    fuente: l.fuente,
    tamano: l.tamano,
    x: l.x,
    y: l.y + dy,
    tinta: [l.x + l.b[0], l.y + dy + l.b[1], l.x + l.b[2], l.y + dy + l.b[3]],
  }));
}

/** Presets de Ger: recorrido en px (x, y), duración del movimiento y duración del fundido con desenfoque. */
const ANIMACIONES = {
  left: [215, 0, 1.17, 0.25],
  right: [-130, 0, 0.77, 0.17],
  up: [0, 140, 0.47, 0.23],
  quieta: [0, 0, 0, 0],
} as const;

const escapar = (t: string) => t.replace(/\\/g, "\\\\").replace(/[{}]/g, "").replace(/\r?\n/g, " ");

/** Tiempo ASS del comienzo del cuadro n (medio cuadro antes, para que el evento caiga en un solo cuadro). */
export function tiempoDeCuadro(n: number, fps: number): string {
  const c = Math.max(0, Math.round(((n - 0.5) / fps) * 100));
  return `${Math.floor(c / 360000)}:${String(Math.floor(c / 6000) % 60).padStart(2, "0")}:${String(Math.floor(c / 100) % 60).padStart(2, "0")}.${String(c % 100).padStart(2, "0")}`;
}

/**
 * Eventos ASS de un patrón, cuadro por cuadro. `entradas` es el segundo en que entra cada línea;
 * `pegado` indica que el patrón siguiente arranca enseguida (corte seco en vez de fundido de salida).
 */
export function eventosDePatronFino(
  pt: Patron,
  entradas: number[],
  ancho: number,
  alto: number,
  fps: number,
  destino: PlanEdicion["destino"],
  tipo: Tipografia,
  pegado = false,
): string[] {
  const k = alto / 1920;
  const out: string[] = [];
  const N = (s: number) => Math.round(s * fps);
  const T = (n: number) => tiempoDeCuadro(n, fps);
  const alfa = (a: number) => `&H${Math.round(255 * (1 - Math.min(Math.max(a, 0), 1))).toString(16).toUpperCase().padStart(2, "0")}&`;
  const frenado = (t: number) => 1 - Math.pow(1 - t, 4);
  const n1 = N(pt.hasta);
  const salida = pegado ? 0 : 3;
  ubicarPatronFino(pt, ancho, alto, destino, tipo).forEach((l, i) => {
    const m = tipo.metricas!(l.fuente)!;
    const f = NOMBRE_ASS[l.fuente];
    const fs = Number((l.tamano * m.celda).toFixed(2));
    const texto = escapar(l.texto);
    const propia = pt.lineas[i]?.animacion;
    const cual = propia === "slide-left" ? "left" : propia === "slide-right" ? "right" : propia === "slide-up-clean" ? "up" : propia === "ninguna" ? "quieta"
      : pt.animacion === "slide-up-clean" ? "up" : pt.animacion === "alternada" ? (i % 2 ? "right" : "left") : "quieta";
    const [dx, dy, dm, df] = ANIMACIONES[cual];
    const n0 = N(entradas[i] ?? pt.desde);
    const d = Math.max(1.5 * k, l.tamano * 0.02);
    const cuadro = (a: number, b: number, ox: number, oy: number, opacidad: number, desenfoque: number) => {
      const capa = (nivel: number, x: number, y: number, o: number, blur: number, extra: string) =>
        out.push(
          `Dialogue: ${nivel},${T(a)},${T(b)},Patron,,0,0,0,,{\\an7\\pos(${(l.x + ox + x).toFixed(1)},${(l.y + oy + y - l.tamano * m.ascenso).toFixed(1)})\\fn${f.nombre}\\fs${fs}\\b${f.negrita}\\i${f.cursiva}\\q2\\shad0\\bord0\\blur${Number(blur.toFixed(1))}${extra}\\alpha${alfa(o * opacidad)}}${texto}`,
        );
      if (pt.tinta === "negra") {
        if (pt.rgb) {
          capa(3, -d, 0, 0.5, 1.5 * k + desenfoque, "\\c&H2A9CFF&");
          capa(3, d, 0, 0.5, 1.5 * k + desenfoque, "\\c&HFF7A30&");
        }
        capa(5, 0, 0, 1, 0.8 * k + desenfoque, "\\c&H101010&");
        return;
      }
      // Sombra suave (TR - Drop Shadow x2), glow en dos fases en la clave, corrimiento RGB y el texto.
      capa(1, 0, 4 * k, 0.55, 7 * k + desenfoque, `\\c&H000000&\\bord${Number((2 * k).toFixed(1))}\\3c&H000000&`);
      if (l.rol === "clave" && pt.glow) {
        capa(2, 0, 0, 0.34, 30 * k, `\\bord${Number((9 * k).toFixed(1))}\\c&HFFFFFF&\\3c&HFFFFFF&`);
        capa(2, 0, 0, 0.5, 10 * k, `\\bord${Number((3 * k).toFixed(1))}\\c&HFFFFFF&\\3c&HFFFFFF&`);
      }
      if (pt.rgb) {
        capa(3, -d, 0, 0.75, 1.2 * k + desenfoque, "\\c&H3C8CFF&");
        capa(3, d, 0, 0.75, 1.2 * k + desenfoque, "\\c&HFF7850&");
      }
      capa(5, 0, 0, 1, 0.6 * k + desenfoque, "\\c&HFFFFFF&");
    };
    const dt = 1 / fps;
    const movimiento = Math.ceil(dm * fps);
    const lugar = (a: number) => {
      if (!dm) return { e: 1, q: pt.animacion === "flicker" ? (a - n0 === 1 ? 0 : 1) : 1 };
      const t = (a - n0 + 1) * dt;
      return { e: frenado(Math.min(1, t / dm)), q: Math.min(1, t / df) };
    };
    let a = n0;
    const fin = n1 - salida;
    const animados = pt.animacion === "flicker" ? 3 : movimiento;
    for (; a < Math.min(n0 + animados, fin); a++) {
      const { e, q } = lugar(a);
      cuadro(a, a + 1, dx * k * (1 - e), dy * k * (1 - e), q, dm ? 14 * k * (1 - q) : 0);
    }
    if (a < fin) {
      cuadro(a, fin, 0, 0, 1, 0);
      a = fin;
    }
    for (; a < n1; a++) {
      const { e } = lugar(a);
      cuadro(a, a + 1, dx * k * (1 - e), dy * k * (1 - e), (n1 - a) / (salida + 1), 0);
    }
  });
  return out;
}
