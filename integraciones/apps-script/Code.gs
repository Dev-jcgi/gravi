/**
 * Gravi en el Vacío — receptor de datos en Google Sheets.
 *
 * Recibe por POST (JSON en texto plano):
 *   - tipo "comentario": formulario de comentarios del sitio
 *   - tipo "test":       pre-test / post-test de la página de docentes
 *   - tipo "evento":     telemetría anónima enviada por el juego WebGL
 *
 * Instalación (5 minutos):
 *   1. Crea una hoja de cálculo nueva en Google Sheets.
 *   2. Extensiones → Apps Script. Borra el contenido y pega este archivo.
 *   3. Implementar → Nueva implementación → Tipo: Aplicación web.
 *      Ejecutar como: Yo.  Quién tiene acceso: Cualquier usuario.
 *   4. Copia la URL que termina en /exec y pégala en:
 *        - site/src/config.ts           → sheetsEndpoint
 *        - TelemetriaWeb (Inspector)    → endpoint
 *   5. Cada vez que cambies este código: Implementar → Gestionar implementaciones → Editar → Versión nueva.
 */

const HOJAS = {
  comentario: ['recibido', 'enviado', 'rol', 'nivel', 'utilidad', 'comentario', 'correo'],
  test: ['recibido', 'enviado', 'codigo', 'momento', 'puntaje', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  evento: ['recibido', 'sesion', 'evento', 'escena', 'nivel', 'valor', 'detalle', 'tiempoJuego', 'plataforma'],
};

const MAX_CAMPO = 2000;

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (data.website) return respuesta({ ok: true }); // campo trampa: bot
    const tipo = HOJAS[data.tipo] ? data.tipo : null;
    if (!tipo) return respuesta({ ok: false, error: 'tipo desconocido' });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const hoja = obtenerHoja(tipo);
      data.recibido = new Date().toISOString();
      const fila = HOJAS[tipo].map((col) => String(data[col] ?? '').slice(0, MAX_CAMPO));
      hoja.appendRow(fila);
    } finally {
      lock.releaseLock();
    }
    return respuesta({ ok: true });
  } catch (err) {
    return respuesta({ ok: false, error: String(err) });
  }
}

function doGet() {
  return respuesta({ ok: true, servicio: 'gravi-datos' });
}

function obtenerHoja(tipo) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(tipo);
  if (!hoja) {
    hoja = libro.insertSheet(tipo);
    hoja.appendRow(HOJAS[tipo]);
    hoja.setFrozenRows(1);
  }
  return hoja;
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
