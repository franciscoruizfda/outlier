/**
 * Outlier Edicion: funciones que corren dentro de Premiere (ExtendScript).
 * Version minima: insertar un MOGRT en la secuencia activa y escribirle el texto.
 */
var OUTLIER = OUTLIER || {};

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
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (typeof v === "string") {
      return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")
        .replace(/[\x00-\x1f]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }) + '"';
    }
    if (v instanceof Array) {
      for (i = 0; i < v.length; i++) partes.push(JSON.stringify(v[i]));
      return "[" + partes.join(",") + "]";
    }
    for (i in v) { if (v.hasOwnProperty(i)) partes.push(JSON.stringify(String(i)) + ":" + JSON.stringify(v[i])); }
    return "{" + partes.join(",") + "}";
  };
}

OUTLIER.responder = function (ok, datos) {
  var partes = [];
  for (var k in datos) {
    if (datos.hasOwnProperty(k)) partes.push('"' + k + '":"' + String(datos[k]).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ") + '"');
  }
  return '{"ok":' + (ok ? "true" : "false") + (partes.length ? "," + partes.join(",") : "") + "}";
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

/** true si la pista tiene un clip en ese punto o mas adelante (importMGT lo podria pisar). */
OUTLIER.pistaOcupada = function (sec, pista, segundos) {
  if (pista >= sec.videoTracks.numTracks) return false;
  var clips = sec.videoTracks[pista].clips;
  for (var i = 0; i < clips.numItems; i++) {
    if (clips[i].end.seconds > segundos) return true;
  }
  return false;
};

/**
 * Inserta un MOGRT en la secuencia activa.
 * orden = JSON con: mogrt (ruta al .mogrt), segundo (donde, en segundos; -1 = donde esta el cabezal),
 * pistaVideo (0 = V1), texto (opcional), parametroTexto (opcional).
 */
OUTLIER.insertarMogrt = function (ordenJson) {
  try {
    var orden = JSON.parse(ordenJson);
    var sec = app.project.activeSequence;
    if (!sec) return OUTLIER.responder(false, { error: "No hay una secuencia abierta." });
    var archivo = new File(orden.mogrt);
    if (!archivo.exists) return OUTLIER.responder(false, { error: "No encuentro el MOGRT: " + orden.mogrt });
    var tiempo = sec.getPlayerPosition();
    if (orden.segundo !== undefined && orden.segundo >= 0) {
      tiempo = new Time();
      tiempo.seconds = orden.segundo;
    }
    var pista = orden.pistaVideo || 0;
    if (!orden.pisar && OUTLIER.pistaOcupada(sec, pista, tiempo.seconds)) {
      return OUTLIER.responder(false, { error: "La pista V" + (pista + 1) + " tiene un clip en ese punto o mas adelante. Elegi una pista vacia desde ahi." });
    }
    var clip = sec.importMGT(archivo.fsName, tiempo.ticks, pista, 0);
    if (!clip) return OUTLIER.responder(false, { error: "Premiere no pudo insertar el MOGRT." });
    var comp = OUTLIER.componenteDe(clip);
    var usado = "";
    if (comp && orden.texto) usado = OUTLIER.escribirTexto(comp, orden.texto, orden.parametroTexto);
    return OUTLIER.responder(true, {
      clip: clip.name,
      textoEscritoEn: usado,
      parametros: OUTLIER.parametros(comp).join(" | "),
      aviso: orden.texto && !usado ? "Inserte el MOGRT pero no encontre el parametro de texto; mira la lista de parametros." : ""
    });
  } catch (e) {
    return OUTLIER.responder(false, { error: e.toString() });
  }
};

OUTLIER.estado = function () {
  var sec = app.project && app.project.activeSequence;
  return OUTLIER.responder(true, { premiere: app.version, proyecto: app.project ? app.project.name : "", secuencia: sec ? sec.name : "" });
};
