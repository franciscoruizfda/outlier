/**
 * Outlier Edición: funciones que corren dentro de Premiere (ExtendScript).
 * Versión mínima: insertar un MOGRT en la secuencia activa y escribirle el texto.
 */
var OUTLIER = OUTLIER || {};

OUTLIER.responder = function (ok, datos) {
  var partes = [];
  for (var k in datos) {
    if (datos.hasOwnProperty(k)) partes.push('"' + k + '":"' + String(datos[k]).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ") + '"');
  }
  return '{"ok":' + (ok ? "true" : "false") + (partes.length ? "," + partes.join(",") : "") + "}";
};

/** Nombres de los parámetros editables de un clip de gráficos (para saber cómo se llama el de texto). */
OUTLIER.parametros = function (componente) {
  var nombres = [];
  if (!componente || !componente.properties) return nombres;
  for (var i = 0; i < componente.properties.numItems; i++) nombres.push(componente.properties[i].displayName);
  return nombres;
};

/** Componente con los controles del MOGRT: de After (getMGTComponent) o, si es de Premiere, el de gráficos. */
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

/** Escribe el texto en el primer parámetro de texto que encuentra (o en el que se pida por nombre). */
OUTLIER.escribirTexto = function (componente, texto, nombreParametro) {
  var candidatos = [];
  if (nombreParametro) candidatos.push(nombreParametro);
  candidatos = candidatos.concat(["Text", "Texto", "Source Text", "Texto de origen", "Title", "Título"]);
  for (var i = 0; i < candidatos.length; i++) {
    var p = componente.properties.getParamForDisplayName(candidatos[i]);
    if (!p) continue;
    var actual = p.getValue();
    try {
      // Los MOGRT de After guardan el texto como JSON con textEditValue.
      var json = JSON.parse(actual);
      json.textEditValue = texto;
      p.setValue(JSON.stringify(json), true);
    } catch (e) {
      p.setValue(texto, true);
    }
    return candidatos[i];
  }
  return "";
};

/**
 * Inserta un MOGRT en la secuencia activa.
 * orden = JSON con: mogrt (ruta al .mogrt), segundo (dónde, en segundos; -1 = donde está el cabezal),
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
    var clip = sec.importMGT(archivo.fsName, tiempo.ticks, orden.pistaVideo || 0, 0);
    if (!clip) return OUTLIER.responder(false, { error: "Premiere no pudo insertar el MOGRT." });
    var comp = OUTLIER.componenteDe(clip);
    var usado = "";
    if (comp && orden.texto) usado = OUTLIER.escribirTexto(comp, orden.texto, orden.parametroTexto);
    return OUTLIER.responder(true, {
      clip: clip.name,
      textoEscritoEn: usado,
      parametros: OUTLIER.parametros(comp).join(" | "),
      aviso: orden.texto && !usado ? "Inserté el MOGRT pero no encontré el parámetro de texto; mirá la lista de parámetros." : ""
    });
  } catch (e) {
    return OUTLIER.responder(false, { error: e.toString() });
  }
};

OUTLIER.estado = function () {
  var sec = app.project && app.project.activeSequence;
  return OUTLIER.responder(true, { premiere: app.version, proyecto: app.project ? app.project.name : "", secuencia: sec ? sec.name : "" });
};
