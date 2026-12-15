import { AbrirPorHash } from "./abrir-por-hash";
import {
  BarChart3,
  ChevronRight,
  Compass,
  Eye,
  Handshake,
  Swords,
  Wrench,
  MessageSquareText,
  Radio,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";

/** Qué datos pedirle al cliente para que Inteligencia trabaje con números reales, con período y dónde sacarlos. */
const PASOS = [
  {
    icono: BarChart3,
    titulo: "Contenido por video",
    periodo: "90 días · 365 si sube pocos largos",
    tipo: "Estadísticas",
    detalle:
      "Un export por pestaña (Videos, Shorts, En vivo) con vistas, impresiones, CTR de impresiones, duración media, porcentaje medio visto, suscriptores obtenidos, me gusta, comentarios y compartidos. En Shorts, también “Se quedaron viendo”.",
  },
  {
    icono: Users,
    titulo: "Audiencia",
    periodo: "Últimos 90 días",
    tipo: "Estadísticas",
    detalle:
      "Espectadores nuevos, ocasionales y habituales; vistas de suscriptores y no suscriptores; edad, género y países; cuándo están conectados; otros canales y videos que mira la audiencia.",
  },
  {
    icono: TrendingUp,
    titulo: "Fuentes de tráfico",
    periodo: "Últimos 90 días",
    tipo: "Estadísticas",
    detalle:
      "Feed de Shorts, sugeridos, búsqueda, exploración y externas, más los términos de búsqueda de YouTube más usados.",
  },
  {
    icono: Timer,
    titulo: "Curvas de retención",
    periodo: "Desde que se publicó cada video",
    tipo: "Estadísticas",
    detalle:
      "Captura de la curva, el CTR y las fuentes de tráfico (en cada video: Participación → Retención de audiencia) de 3 videos largos fuertes y 3 flojos, y de 2 Shorts fuertes y 2 flojos con “Se quedaron viendo”.",
  },
  {
    icono: BarChart3,
    titulo: "Resumen general",
    periodo: "Últimos 28 días",
    tipo: "Estadísticas",
    detalle:
      "Vistas, tiempo de visualización y suscriptores, con la comparación contra los 28 días anteriores. Es la línea base para medir después.",
  },
  {
    icono: MessageSquareText,
    titulo: "Comentarios",
    periodo: "3 a 10 videos",
    tipo: "Comentarios y DMs",
    detalle:
      "El texto de 20 a 30 comentarios, de videos que rindieron bien y mal. Sirven más las preguntas, pedidos y quejas que los elogios. Sin nombres de usuario.",
  },
  {
    icono: Radio,
    titulo: "Twitch",
    periodo: "Últimos 90 días",
    tipo: "Estadísticas",
    detalle:
      "De Twitch Tracker: espectadores promedio y pico, horas transmitidas, seguidores ganados y juegos o categorías.",
  },
];

/** Para un cliente que arranca de cero: no hay estadísticas, así que lo que más sirve es su punto de partida. */
const PASOS_DESDE_CERO = [
  {
    icono: Compass,
    titulo: "Punto de partida",
    periodo: "Una vez",
    tipo: "Contexto del cliente",
    detalle:
      "Quién es, qué sabe o qué ofrece, a quién le quiere hablar y qué quiere lograr en los primeros 90 días. Si ya tiene una comunidad en otro lado (amigos, clientes, otra red), contalo.",
  },
  {
    icono: Wrench,
    titulo: "Recursos y límites",
    periodo: "Una vez",
    tipo: "Contexto del cliente",
    detalle:
      "Cuánto tiempo por semana puede dedicarle, con qué graba y edita, si se muestra a cámara, en qué redes quiere estar y qué temas o formatos no quiere hacer.",
  },
  {
    icono: Eye,
    titulo: "Referentes",
    periodo: "3 a 5 cuentas",
    tipo: "Referencias",
    detalle:
      "Cuentas que le gustan, del nicho o de afuera, con el link y qué le gusta de cada una. Sirven para ubicar el estilo que busca.",
  },
  {
    icono: Swords,
    titulo: "Competencia que conoce",
    periodo: "Las que tenga en mente",
    tipo: "Competencia",
    detalle:
      "Cuentas que le hablan al mismo público. Si no conoce ninguna, Competencia las busca sola.",
  },
  {
    icono: Handshake,
    titulo: "Oferta",
    periodo: "Si el foco es ventas",
    tipo: "Comercial",
    detalle: "Qué vende o va a vender, a qué precio y cómo se compra hoy.",
  },
];

export function GuiaDatos({ desdeCero = false }: { desdeCero?: boolean }) {
  if (desdeCero) return <GuiaDesdeCero />;
  return (
    <>
      <AbrirPorHash id="guia-datos" />
      <details
        id="guia-datos"
        className="group mb-3 scroll-mt-6 rounded-2xl border border-inteligencia/30 bg-inteligencia/[0.06]"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-texto">
          <ChevronRight className="size-4 text-inteligencia transition group-open:rotate-90" />
          Qué datos cargar para que los análisis usen números reales
        </summary>
        <div className="space-y-3 px-4 pb-4">
          <p className="text-xs leading-relaxed text-suave">
            Casi todo sale de{" "}
            <b className="text-texto">YouTube Studio → Estadísticas</b>: la
            tabla por video desde el Modo avanzado, la audiencia desde su
            pestaña y las curvas desde cada video. Elegí el período arriba a la
            derecha y, cuando se pueda, exportá la tabla (ícono de flecha → CSV
            o Google Sheets): pegar el export sirve más que una captura. Anotá
            la fecha en que lo sacaste. Si solo podés juntar una parte, empezá
            por audiencia, la tabla por video y las curvas de los videos largos.
          </p>
          <ol className="space-y-2">
            {PASOS.map(({ icono: I, titulo, periodo, tipo, detalle }, i) => (
              <li
                key={titulo}
                className="flex gap-3 rounded-xl border border-borde bg-fondo/40 p-3"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-inteligencia/15 text-xs font-bold text-inteligencia">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-texto">
                    <I className="size-4 text-inteligencia" /> {titulo}
                    <span className="rounded-full border border-borde bg-panel-2 px-2 py-0.5 text-[11px] font-normal text-suave">
                      {periodo}
                    </span>
                    <span className="text-[11px] font-normal text-tenue">
                      Cargar como: {tipo}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-suave">
                    {detalle}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </>
  );
}

function GuiaDesdeCero() {
  return (
    <>
      <AbrirPorHash id="guia-datos" />
      <details
        id="guia-datos"
        open
        className="group mb-3 scroll-mt-6 rounded-2xl border border-inteligencia/30 bg-inteligencia/[0.06]"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-texto">
          <ChevronRight className="size-4 text-inteligencia transition group-open:rotate-90" />
          Arranca de cero: qué cargar
        </summary>
        <div className="space-y-3 px-4 pb-4">
          <p className="text-xs leading-relaxed text-suave">
            Todavía no hay estadísticas propias, así que Inteligencia trabaja
            con el nicho: Audiencia estudia al público al que apunta,
            Competencia y Tendencias miran qué funciona hoy, y el Estratega arma
            una <b className="text-texto">ficha de arranque</b> para los
            primeros 90 días. Análisis de estadísticas se habilita con la
            primera publicación. Cuanto más claro el punto de partida, mejor la
            ficha.
          </p>
          <ol className="space-y-2">
            {PASOS_DESDE_CERO.map(
              ({ icono: I, titulo, periodo, tipo, detalle }, i) => (
                <li
                  key={titulo}
                  className="flex gap-3 rounded-xl border border-borde bg-fondo/40 p-3"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-inteligencia/15 text-xs font-bold text-inteligencia">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-texto">
                      <I className="size-4 text-inteligencia" /> {titulo}
                      <span className="rounded-full border border-borde bg-panel-2 px-2 py-0.5 text-[11px] font-normal text-suave">
                        {periodo}
                      </span>
                      <span className="text-[11px] font-normal text-tenue">
                        Cargar como: {tipo}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-suave">
                      {detalle}
                    </p>
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </details>
    </>
  );
}
