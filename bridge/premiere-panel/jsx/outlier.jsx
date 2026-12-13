/**
 * Outlier Edicion: funciones que corren dentro de Premiere (ExtendScript).
 * El panel las llama con OUTLIER.ejecutar(nombre, datosJson) y siempre devuelven un JSON con "ok".
 * Ninguna guarda, cierra ni borra nada del proyecto: solo leen, importan o agregan.
 */
var OUTLIER = OUTLIER || {};
OUTLIER.version = "0.2.0";

// ExtendScript no trae JSON: version minima propia (los datos vienen del panel o del propio Premiere).
if (typeof JSON === "undefined") { JSON = {}; }
if (typeof JSON.parse !== "function") {
  JSON.parse = function (texto) {
    if (!/^[\],:{}\s]*$/.test(String(texto).replace(/\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g, "@").replace(/"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g, "]").replace(/(?:^|:|,)(?:\s*\[)+/g, ""))) {
      throw new Error("JSON invalido");
    }
    return eval("(" + texto + ")");
  };
}
if (typeof JSON.stringify !== "function") {
  JSON.stringify = function (v) {
    var i, partes = [];
    if (v === null || v === undefined) return "null";
    if (typeof v === "number") return isFinite(v) ? String(v) : "null";
    if (typeof v === "boolean") return String(v);
    if (typeof v === "string") {
      return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")
        .replace(/[\x00-\x1f]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }) + '"';
    }
    if (Object.prototype.toString.call(v) === "[object Array]") {
      for (i = 0; i < v.length; i++) partes.push(JSON.stringify(v[i]));
      return "[" + partes.join(",") + "]";
    }
    for (i in v) { if (v.hasOwnProperty(i)) partes.push(JSON.stringify(String(i)) + ":" + JSON.stringify(v[i])); }
    return "{" + partes.join(",") + "}";
  };
}

OUTLIER.bien = function (datos) {
  datos = datos || {};
  datos.ok = true;
  return JSON.stringify(datos);
};
OUTLIER.mal = function (mensaje) {
  return JSON.stringify({ ok: false, error: String(mensaje) });
};
OUTLIER.r3 = function (n) {
  return Math.round(n * 1000) / 1000;
};
OUTLIER.tiempo = function (segundos) {
  var t = new Time();
  t.seconds = segundos;
  return t;
};
OUTLIER.secuencia = function () {
  var sec = app.project ? app.project.activeSequence : null;
  if (!sec) throw new Error("No hay una secuencia abierta.");
  return sec;
};

/** Busca en todo el proyecto el elemento cuyo archivo es esa ruta. */
OUTLIER.buscarPorRuta = function (carpeta, ruta) {
  var buscada = String(ruta).replace(/\//g, "\\").toLowerCase();
  for (var i = 0; i < carpeta.children.numItems; i++) {
    var hijo = carpeta.children[i];
    if (hijo.type === ProjectItemType.BIN) {
      var dentro = OUTLIER.buscarPorRuta(hijo, ruta);
      if (dentro) return dentro;
    } else {
      var suya = "";
      try { suya = String(hijo.getMediaPath() || ""); } catch (e) { suya = ""; }
      if (suya.replace(/\//g, "\\").toLowerCase() === buscada) return hijo;
    }
  }
  return null;
};

/** Carpeta del proyecto con ese nombre en la raiz; la crea si no esta. */
OUTLIER.carpetaDe = function (nombre) {
  var raiz = app.project.rootItem;
  if (!nombre) return raiz;
  for (var i = 0; i < raiz.children.numItems; i++) {
    if (raiz.children[i].type === ProjectItemType.BIN && raiz.children[i].name === nombre) return raiz.children[i];
  }
  return raiz.createBin(nombre);
};

/** Elemento del proyecto para un archivo: el que ya esta o, si no, lo importa a la carpeta "Outlier". */
OUTLIER.elementoDe = function (ruta, carpeta) {
  var archivo = new File(ruta);
  if (!archivo.exists) throw new Error("No encuentro el archivo: " + ruta);
  var ya = OUTLIER.buscarPorRuta(app.project.rootItem, archivo.fsName);
  if (ya) return ya;
  app.project.importFiles([archivo.fsName], true, OUTLIER.carpetaDe(carpeta || "Outlier"), false);
  var nuevo = OUTLIER.buscarPorRuta(app.project.rootItem, archivo.fsName);
  if (!nuevo) throw new Error("Premiere no pudo importar: " + ruta);
  return nuevo;
};

/** true si la pista tiene algun clip que toque el tramo [desde, hasta). */
OUTLIER.tramoOcupado = function (pista, desde, hasta) {
  for (var i = 0; i < pista.clips.numItems; i++) {
    var c = pista.clips[i];
    if (c.start.seconds < hasta - 0.0005 && c.end.seconds > desde + 0.0005) return true;
  }
  return false;
};

OUTLIER.ordenes = {};

/** Version de Premiere, proyecto y secuencia abierta, con sus pistas. */
OUTLIER.ordenes.estado = function () {
  var datos = { panel: OUTLIER.version, premiere: app.version, proyecto: app.project ? app.project.name : "", rutaDelProyecto: app.project ? String(app.project.path) : "", secuencia: "" };
  var sec = app.project ? app.project.activeSequence : null;
  if (sec) {
    datos.secuencia = sec.name;
    datos.pistasDeVideo = sec.videoTracks.numTracks;
    datos.pistasDeAudio = sec.audioTracks.numTracks;
    datos.cabezal = OUTLIER.r3(sec.getPlayerPosition().seconds);
    datos.duracion = OUTLIER.r3(sec.end / 254016000000);
    try { datos.cuadrosPorSegundo = OUTLIER.r3(254016000000 / Number(sec.timebase)); } catch (e) {}
    try { datos.ancho = sec.frameSizeHorizontal; datos.alto = sec.frameSizeVertical; } catch (e2) {}
  }
  var nombres = [];
  for (var i = 0; app.project && i < app.project.sequences.numSequences; i++) nombres.push(app.project.sequences[i].name);
  datos.secuencias = nombres;
  return OUTLIER.bien(datos);
};

/** Lista los clips de la secuencia abierta, pista por pista. Sirve para leer lo que hizo o corrigio Ger. */
OUTLIER.ordenes.leerSecuencia = function () {
  var sec = OUTLIER.secuencia();
  var leer = function (pistas, letra) {
    var salida = [];
    for (var p = 0; p < pistas.numTracks; p++) {
      var clips = [];
      for (var i = 0; i < pistas[p].clips.numItems; i++) {
        var c = pistas[p].clips[i];
        var ruta = "";
        try { ruta = c.projectItem ? String(c.projectItem.getMediaPath() || "") : ""; } catch (e) { ruta = ""; }
        var efectos = [];
        try { for (var k = 0; k < c.components.numItems; k++) efectos.push(c.components[k].displayName); } catch (e2) {}
        clips.push({ nombre: c.name, desde: OUTLIER.r3(c.start.seconds), hasta: OUTLIER.r3(c.end.seconds), entrada: OUTLIER.r3(c.inPoint.seconds), salida: OUTLIER.r3(c.outPoint.seconds), archivo: ruta, efectos: efectos });
      }
      salida.push({ pista: letra + (p + 1), clips: clips });
    }
    return salida;
  };
  var marcadores = [];
  try {
    var m = sec.markers.getFirstMarker();
    while (m) {
      marcadores.push({ segundo: OUTLIER.r3(m.start.seconds), nombre: m.name, nota: m.comments });
      m = sec.markers.getNextMarker(m);
    }
  } catch (e) {}
  return OUTLIER.bien({ secuencia: sec.name, video: leer(sec.videoTracks, "V"), audio: leer(sec.audioTracks, "A"), marcadores: marcadores });
};

/** Importa archivos al proyecto, en una carpeta (por defecto "Outlier"). datos: archivos[], carpeta. */
OUTLIER.ordenes.importar = function (datos) {
  var hechos = [];
  for (var i = 0; i < datos.archivos.length; i++) hechos.push(OUTLIER.elementoDe(datos.archivos[i], datos.carpeta).name);
  return OUTLIER.bien({ importados: hechos });
};

/**
 * Pone un archivo en la secuencia abierta. datos: archivo, segundo, pista (0 = V1 o A1), tipo ("video" o "audio"),
 * entrada y salida (opcionales, en segundos del archivo), pisar (por defecto no pisa lo que haya).
 */
OUTLIER.ordenes.colocar = function (datos) {
  var sec = OUTLIER.secuencia();
  var pistas = datos.tipo === "audio" ? sec.audioTracks : sec.videoTracks;
  var n = datos.pista || 0;
  if (n >= pistas.numTracks) throw new Error("La secuencia no tiene la pista " + (datos.tipo === "audio" ? "A" : "V") + (n + 1) + ". Agregala a mano y repeti.");
  var elemento = OUTLIER.elementoDe(datos.archivo, datos.carpeta);
  var largo = -1;
  if (datos.entrada !== undefined && datos.salida !== undefined) {
    // 4 = audio y video a la vez.
    elemento.setInPoint(datos.entrada, 4);
    elemento.setOutPoint(datos.salida, 4);
    largo = datos.salida - datos.entrada;
  }
  if (!datos.pisar && OUTLIER.tramoOcupado(pistas[n], datos.segundo, largo > 0 ? datos.segundo + largo : datos.segundo + 0.04)) {
    throw new Error("La pista ya tiene un clip en ese tramo. Elegi otra pista o manda pisar: true.");
  }
  pistas[n].overwriteClip(elemento, OUTLIER.tiempo(datos.segundo));
  if (largo > 0) {
    try { elemento.clearInPoint(4); elemento.clearOutPoint(4); } catch (e) {}
  }
  return OUTLIER.bien({ clip: elemento.name, pista: (datos.tipo === "audio" ? "A" : "V") + (n + 1), segundo: datos.segundo });
};

/** Importa un XML de secuencia (el que genera el puente) y abre la secuencia que trae. datos: archivo, abrir. */
OUTLIER.ordenes.importarSecuencia = function (datos) {
  var archivo = new File(datos.archivo);
  if (!archivo.exists) throw new Error("No encuentro el XML: " + datos.archivo);
  var antes = {};
  var i;
  for (i = 0; i < app.project.sequences.numSequences; i++) antes[app.project.sequences[i].sequenceID] = true;
  app.project.importFiles([archivo.fsName], true, OUTLIER.carpetaDe(datos.carpeta || "Outlier"), false);
  var nuevas = [];
  for (i = 0; i < app.project.sequences.numSequences; i++) {
    var s = app.project.sequences[i];
    if (!antes[s.sequenceID]) {
      nuevas.push(s.name);
      if (datos.abrir !== false) app.project.openSequence(s.sequenceID);
    }
  }
  if (!nuevas.length) throw new Error("Premiere importo el archivo pero no aparecio ninguna secuencia nueva.");
  return OUTLIER.bien({ secuencias: nuevas });
};

/** Abre una secuencia del proyecto por nombre. datos: nombre. */
OUTLIER.ordenes.abrirSecuencia = function (datos) {
  for (var i = 0; i < app.project.sequences.numSequences; i++) {
    var s = app.project.sequences[i];
    if (s.name === datos.nombre) {
      app.project.openSequence(s.sequenceID);
      return OUTLIER.bien({ secuencia: s.name });
    }
  }
  throw new Error("No hay una secuencia que se llame: " + datos.nombre);
};

/** Agrega marcadores a la secuencia abierta. datos: marcadores[] con segundo, nombre, nota, duracion. */
OUTLIER.ordenes.marcar = function (datos) {
  var sec = OUTLIER.secuencia();
  for (var i = 0; i < datos.marcadores.length; i++) {
    var d = datos.marcadores[i];
    var m = sec.markers.createMarker(d.segundo);
    m.name = d.nombre || "";
    m.comments = d.nota || "";
    if (d.duracion) m.end = OUTLIER.tiempo(d.segundo + d.duracion);
  }
  return OUTLIER.bien({ marcadores: datos.marcadores.length });
};

/** Mueve el cabezal. datos: segundo. */
OUTLIER.ordenes.irA = function (datos) {
  var sec = OUTLIER.secuencia();
  sec.setPlayerPosition(OUTLIER.tiempo(datos.segundo).ticks);
  return OUTLIER.bien({ cabezal: datos.segundo });
};

/** Guarda en PNG el cuadro de la secuencia en ese segundo. datos: segundo, archivo. */
OUTLIER.ordenes.exportarCuadro = function (datos) {
  var sec = OUTLIER.secuencia();
  if (typeof sec.exportFramePNG !== "function") throw new Error("Esta version de Premiere no deja exportar un cuadro desde el panel.");
  sec.exportFramePNG(OUTLIER.tiempo(datos.segundo).ticks, new File(datos.archivo).fsName);
  return OUTLIER.bien({ archivo: datos.archivo });
};

/** Nombres de los parametros editables de un clip de graficos (para saber como se llama el de texto). */
OUTLIER.parametros = function (componente) {
  var nombres = [];
  if (!componente || !componente.properties) return nombres;
  for (var i = 0; i < componente.properties.numItems; i++) nombres.push(componente.properties[i].displayName);
  return nombres;
};

/** Componente con los controles del MOGRT: de After (getMGTComponent) o, si es de Premiere, el de graficos. */
OUTLIER.componenteDe = function (clip) {
  var c = null;
  try { c = clip.getMGTComponent(); } catch (e) { c = null; }
  if (c) return c;
  for (var i = 0; i < clip.components.numItems; i++) {
    var nombre = clip.components[i].displayName;
    if (nombre !== "Opacity" && nombre !== "Motion" && nombre !== "Opacidad" && nombre !== "Movimiento") return clip.components[i];
  }
  return null;
};

/**
 * Escribe el texto en el parametro pedido o, si no, en el primero cuyo valor sea un texto de MOGRT
 * (JSON con textEditValue). Devuelve el nombre del parametro, o "" si no hay ninguno. No escribe texto plano.
 */
OUTLIER.escribirTexto = function (componente, texto, nombreParametro) {
  var candidatos = [];
  var i, p, json;
  if (nombreParametro) {
    p = componente.properties.getParamForDisplayName(nombreParametro);
    if (p) candidatos.push(p);
  }
  for (i = 0; i < componente.properties.numItems; i++) candidatos.push(componente.properties[i]);
  for (i = 0; i < candidatos.length; i++) {
    p = candidatos[i];
    json = null;
    try { json = JSON.parse(p.getValue()); } catch (e) { json = null; }
    if (!json || json.textEditValue === undefined) continue;
    json.textEditValue = texto;
    p.setValue(JSON.stringify(json), true);
    return p.displayName;
  }
  return "";
};

/**
 * Inserta un MOGRT en la secuencia abierta. datos: mogrt (ruta), segundo (-1 = donde esta el cabezal),
 * pistaVideo (0 = V1), texto y parametroTexto (opcionales), pisar.
 */
OUTLIER.ordenes.insertarMogrt = function (datos) {
  var sec = OUTLIER.secuencia();
  var archivo = new File(datos.mogrt);
  if (!archivo.exists) throw new Error("No encuentro el MOGRT: " + datos.mogrt);
  var tiempo = sec.getPlayerPosition();
  if (datos.segundo !== undefined && datos.segundo >= 0) tiempo = OUTLIER.tiempo(datos.segundo);
  var pista = datos.pistaVideo || 0;
  if (pista < sec.videoTracks.numTracks && !datos.pisar && OUTLIER.tramoOcupado(sec.videoTracks[pista], tiempo.seconds, 1e9)) {
    throw new Error("La pista V" + (pista + 1) + " tiene un clip en ese punto o mas adelante. Elegi una pista vacia desde ahi.");
  }
  var clip = sec.importMGT(archivo.fsName, tiempo.ticks, pista, 0);
  if (!clip) throw new Error("Premiere no pudo insertar el MOGRT.");
  var comp = OUTLIER.componenteDe(clip);
  var usado = "";
  if (comp && datos.texto) usado = OUTLIER.escribirTexto(comp, datos.texto, datos.parametroTexto);
  return OUTLIER.bien({
    clip: clip.name,
    textoEscritoEn: usado,
    parametros: OUTLIER.parametros(comp),
    aviso: datos.texto && !usado ? "Inserte el MOGRT pero no encontre el parametro de texto; mira la lista de parametros." : ""
  });
};

/** Entrada unica del panel: corre una orden de la lista y devuelve siempre un JSON. */
OUTLIER.ejecutar = function (nombre, datosJson) {
  try {
    var orden = OUTLIER.ordenes[nombre];
    if (typeof orden !== "function") return OUTLIER.mal("Orden desconocida: " + nombre);
    return orden(datosJson ? JSON.parse(datosJson) : {});
  } catch (e) {
    return OUTLIER.mal(e && e.message ? e.message : e);
  }
};
