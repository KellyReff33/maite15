/**
 * Fiesta de los 15 de Maite: recibe fotos, temas para el DJ y mensajes.
 *
 * Las fotos se guardan en una carpeta de Google Drive.
 * Los temas, mensajes y el registro de fotos quedan en esta planilla.
 * Las mesas se cargan a mano en la pestaña "Mesas" (nombre y número de mesa).
 *
 * Pasos (también están en LEEME.md):
 *  1. Creá una planilla nueva en Google Sheets.
 *  2. Menú Extensiones > Apps Script. Borrá lo que haya y pegá todo este código.
 *  3. Guardá, elegí la función "preparar" arriba y tocá Ejecutar. Aceptá los permisos.
 *  4. Implementar > Nueva implementación > tipo "Aplicación web".
 *     Ejecutar como: Yo. Quién tiene acceso: Cualquier persona. Implementar.
 *  5. Copiá la URL que termina en /exec y pasásela a quien arma la página.
 */

const CARPETA = 'Fotos de los 15 de Maite';
const MAX_FOTOS = 10;

const HOJAS = {
  Fotos:     ['Fecha', 'Nombre', 'Celular', 'Archivo', 'Link'],
  Canciones: ['Fecha', 'Nombre', 'Canción', 'Artista'],
  Mensajes:  ['Fecha', 'Nombre', 'Mensaje'],
  Mesas:     ['Nombre y apellido', 'Mesa'],
};

/* Correr una sola vez desde el editor: crea las pestañas y la carpeta de fotos. */
function preparar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Este código tiene que estar dentro de una planilla (Extensiones > Apps Script).');
  const props = PropertiesService.getScriptProperties();
  props.setProperty('PLANILLA_ID', ss.getId());
  Object.keys(HOJAS).forEach(n => {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HOJAS[n]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, HOJAS[n].length).setFontWeight('bold');
    }
  });
  ['Hoja 1', 'Sheet1'].forEach(n => { const sh = ss.getSheetByName(n); if (sh && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh); });
  const f = carpeta();
  Logger.log('Listo. Carpeta de fotos: ' + f.getUrl());
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'quedan') return json({ ok: true, quedan: Math.max(0, MAX_FOTOS - contarFotos(limpiar(p.celular, 64))) });
    if (p.action === 'mesa') return json({ ok: true, resultados: buscarMesa(p.q) });
    return json({ ok: true, hola: 'Fiesta de Maite' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.action === 'foto') return json(guardarFoto(b));
    if (b.action === 'cancion') {
      if (!limpiar(b.cancion, 120)) return json({ ok: false, error: 'vacio' });
      hoja('Canciones').appendRow([new Date(), limpiar(b.nombre, 60), limpiar(b.cancion, 120), limpiar(b.artista, 80)]);
      return json({ ok: true });
    }
    if (b.action === 'mensaje') {
      if (!limpiar(b.mensaje, 400)) return json({ ok: false, error: 'vacio' });
      hoja('Mensajes').appendRow([new Date(), limpiar(b.nombre, 60), limpiar(b.mensaje, 400)]);
      return json({ ok: true });
    }
    return json({ ok: false, error: 'accion' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function guardarFoto(b) {
  const cel = limpiar(b.celular, 64);
  if (!cel || !b.datos) return { ok: false, error: 'datos' };
  const sh = hoja('Fotos');
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  let fila, quedan;
  try {
    const usadas = contarFotos(cel);
    if (usadas >= MAX_FOTOS) return { ok: false, error: 'limite', quedan: 0 };
    sh.appendRow([new Date(), limpiar(b.nombre, 60), cel, '(subiendo)', '']);
    fila = sh.getLastRow();
    quedan = MAX_FOTOS - usadas - 1;
  } finally {
    lock.releaseLock();
  }
  try {
    const hora = Utilities.formatDate(new Date(), 'America/Argentina/Buenos_Aires', 'HH-mm-ss');
    const nombre = hora + ' - ' + (limpiar(b.nombre, 40) || 'Invitado').replace(/[\\/:*?"<>|]/g, '') + '.jpg';
    const blob = Utilities.newBlob(Utilities.base64Decode(b.datos), 'image/jpeg', nombre);
    const file = carpeta().createFile(blob);
    sh.getRange(fila, 4, 1, 2).setValues([[file.getName(), file.getUrl()]]);
    return { ok: true, quedan: quedan };
  } catch (err) {
    sh.getRange(fila, 4).setValue('(error)');
    return { ok: false, error: 'guardar' };
  }
}

function contarFotos(cel) {
  if (!cel) return 0;
  const sh = hoja('Fotos'), n = sh.getLastRow() - 1;
  if (n <= 0) return 0;
  return sh.getRange(2, 3, n, 2).getValues().filter(r => r[0] === cel && r[1] !== '(error)').length;
}

function buscarMesa(q) {
  const palabras = normalizar(q).split(' ').filter(Boolean);
  if (normalizar(q).length < 3) return [];
  const sh = hoja('Mesas'), n = sh.getLastRow() - 1;
  if (n <= 0) return [];
  return sh.getRange(2, 1, n, 2).getValues()
    .filter(r => r[0] && palabras.every(w => normalizar(r[0]).indexOf(w) !== -1))
    .slice(0, 5)
    .map(r => ({ nombre: String(r[0]), mesa: String(r[1]) }));
}

function hoja(n) {
  const id = PropertiesService.getScriptProperties().getProperty('PLANILLA_ID');
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(n) || ss.insertSheet(n);
}

function carpeta() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('CARPETA_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(CARPETA);
  props.setProperty('CARPETA_ID', f.getId());
  return f;
}

function limpiar(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function normalizar(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
