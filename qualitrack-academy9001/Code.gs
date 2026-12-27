/**
 * @OnlyCurrentDoc
 * Code.gs — QualiTrack-Academy9001 · kontrak v1.0
 * Dibuat otomatis oleh M-Play dari blok @kontrak di index.html (generator v1.3).
 * Jangan ubah blok kontrak di sini; ubah di index.html lalu buat ulang file ini.
 */

/* ===== PENGATURAN ===== */
const APP_NAME = "QualiTrack-Academy9001"; // nama aplikasi (dipakai untuk nama spreadsheet & folder upload)

/* @kontrak:mulai */
    const KONTRAK = {
      "app": "qualitrack-iso9001",
      "version": "1.0",
      "roles": ["admin", "peserta"],
      "schema": {
        "Users": {
          "id": "id",
          "username": "text!",
          "password": "password",
          "nama": "text!",
          "role": "enum:admin|peserta!",
          "aktif": "bool",
          "createdAt": "datetime"
        },
        "ModulISO": {
          "id": "id",
          "kodeKlausul": "text!",
          "judul": "text!",
          "kategori": "enum:Konteks & Kepemimpinan|Perencanaan & Risiko|Dukungan & Operasi|Evaluasi & Peningkatan!",
          "ringkasan": "text!",
          "isiMateri": "text!",
          "lampiranSOP": "image",
          "linkVideo": "text",
          "durasiMenit": "number!",
          "urutan": "number!",
          "createdAt": "datetime"
        },
        "SoalKuis": {
          "id": "id",
          "modulId": "text!",
          "pertanyaan": "text!",
          "opsiA": "text!",
          "opsiB": "text!",
          "opsiC": "text!",
          "opsiD": "text!",
          "kunciJawaban": "enum:A|B|C|D!",
          "createdAt": "datetime"
        },
        "ProgresBelajar": {
          "id": "id",
          "userId": "text",
          "modulId": "text!",
          "statusSelesai": "bool!",
          "tanggalSelesai": "date!",
          "createdAt": "datetime"
        },
        "HasilKuis": {
          "id": "id",
          "userId": "text",
          "modulId": "text!",
          "skor": "number!",
          "jumlahBenar": "number!",
          "totalSoal": "number!",
          "tanggalKerja": "date!",
          "createdAt": "datetime"
        }
      },
      "baca": {
        "Users": ["admin", "peserta"],
        "ModulISO": ["admin", "peserta"],
        "SoalKuis": ["admin", "peserta"],
        "ProgresBelajar": ["admin", "peserta"],
        "HasilKuis": ["admin", "peserta"]
      },
      "actions": {
        "login": { "roles": ["publik"], "data": ["username", "password"] },
        "logout": { "roles": ["admin", "peserta"], "data": [] },
        "changePassword": { "roles": ["admin", "peserta"], "data": ["passwordLama", "passwordBaru"] },
        "getInitialData": { "roles": ["admin", "peserta"], "data": [] },
        "createUsers": { "roles": ["admin"], "data": ["username", "password", "nama", "role", "aktif"] },
        "updateUsers": { "roles": ["admin"], "data": ["id", "username", "nama", "role", "aktif"] },
        "createModulISO": { "roles": ["admin"], "data": ["kodeKlausul", "judul", "kategori", "ringkasan", "isiMateri", "lampiranSOP", "linkVideo", "durasiMenit", "urutan"] },
        "updateModulISO": { "roles": ["admin"], "data": ["id", "kodeKlausul", "judul", "kategori", "ringkasan", "isiMateri", "lampiranSOP", "linkVideo", "durasiMenit", "urutan"] },
        "deleteModulISO": { "roles": ["admin"], "data": ["id"] },
        "createSoalKuis": { "roles": ["admin"], "data": ["modulId", "pertanyaan", "opsiA", "opsiB", "opsiC", "opsiD", "kunciJawaban"] },
        "updateSoalKuis": { "roles": ["admin"], "data": ["id", "modulId", "pertanyaan", "opsiA", "opsiB", "opsiC", "opsiD", "kunciJawaban"] },
        "deleteSoalKuis": { "roles": ["admin"], "data": ["id"] },
        "createProgresBelajar": { "roles": ["admin", "peserta"], "data": ["modulId", "statusSelesai", "tanggalSelesai"] },
        "updateProgresBelajar": { "roles": ["admin", "peserta"], "data": ["id", "modulId", "statusSelesai", "tanggalSelesai"] },
        "deleteProgresBelajar": { "roles": ["admin", "peserta"], "data": ["id"] },
        "createHasilKuis": { "roles": ["admin", "peserta"], "data": ["modulId", "skor", "jumlahBenar", "totalSoal", "tanggalKerja"] },
        "updateHasilKuis": { "roles": ["admin", "peserta"], "data": ["id", "modulId", "skor", "jumlahBenar", "totalSoal", "tanggalKerja"] },
        "deleteHasilKuis": { "roles": ["admin", "peserta"], "data": ["id"] }
      }
    };
    /* @kontrak:selesai */
const SCHEMA = KONTRAK.schema, ACTIONS = KONTRAK.actions, APP_VERSION = KONTRAK.version;

/* ===== HANDLER KHUSUS & ATURAN BISNIS ===== */
const HANDLERS = {
  login: function (d) {
    const nama = String(d.username || '').trim().toLowerCase();
    const u = readAll_('Users').filter(function (r) { return String(r.username).toLowerCase() === nama; })[0];
    if (!u || String(u.password).trim() !== String(d.password || '').trim()) throw err_('LOGIN_FAILED', 'Username atau password salah.');
    if (!u.aktif) throw err_('LOGIN_FAILED', 'Akun ini sudah dinonaktifkan.');
    const token = Utilities.getUuid(), user = { id: u.id, username: u.username, nama: u.nama, role: u.role };
    CacheService.getScriptCache().put('sesi_' + token, JSON.stringify(user), 21600); // 6 jam
    return { token: token, user: user };
  },
  logout: function (d, u, token) { CacheService.getScriptCache().remove('sesi_' + token); return {}; },
  getInitialData: function (d, u) {
    const out = {};
    Object.keys(KONTRAK.baca).forEach(function (n) { if (KONTRAK.baca[n].indexOf(u.role) >= 0) out[n] = bacaUntuk_(n, u); });
    return out;
  },
  changePassword: function (d, u) {
    const lama = String(d.passwordLama || '').trim(), baru = String(d.passwordBaru || '').trim();
    if (baru.length < 3) throw err_('INVALID_DATA', 'Password baru minimal 3 karakter.');
    const me = readAll_('Users').filter(function (r) { return String(r.id) === String(u.id); })[0];
    if (!me || String(me.password).trim() !== lama) throw err_('INVALID_DATA', 'Password lama salah.');
    updateRow_('Users', u.id, { password: baru });
    return { ok: true };
  },
  /* --- hanya untuk multi-role --- */
  createUsers: function (d, u) {
    d.username = String(d.username || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,}$/.test(d.username)) throw err_('INVALID_DATA', 'Username minimal 3 huruf/angka, tanpa spasi.');
    if (readAll_('Users').some(function (r) { return String(r.username).toLowerCase() === d.username; })) throw err_('INVALID_DATA', 'Username sudah dipakai.');
    if (!String(d.password || '').trim()) d.password = '123';
    if (d.aktif === undefined || d.aktif === '') d.aktif = true;
    return crud_('create', 'Users', d, u);
  },
  updateUsers: function (d, u) {
    const diriSendiri = String(d.id) === String(u.id);
    if (diriSendiri && ((d.role && d.role !== u.role) || (d.aktif !== undefined && !isTrue_(d.aktif)))) throw err_('INVALID_DATA', 'Tidak bisa mengubah role atau menonaktifkan akun sendiri.');
    delete d.username;
    if (d.password !== undefined && !String(d.password).trim()) delete d.password; // kosong = tidak diganti
    return crud_('update', 'Users', d, u);
  }
};

/* ===== PINTU MASUK (jangan diubah) ===== */
function doGet() { return out_(ok_(status_())); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out_(fail_('INVALID_DATA', 'Format request tidak valid.')); }
  const action = req.action, data = req.data || {}, rule = ACTIONS[action], fn = handler_(action);
  if (!rule || !fn) return out_(fail_('UNKNOWN_ACTION', 'Action tidak dikenal: ' + action));
  let user = null;
  if (rule.roles.indexOf('publik') < 0) {
    user = sesi_(req.token);
    if (!user) return out_(fail_('SESSION_EXPIRED', 'Sesi habis, silakan login lagi.'));
    if (rule.roles.indexOf(user.role) < 0) return out_(fail_('ROLE_DENIED', 'Kamu tidak punya akses untuk ini.'));
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    return out_(ok_(fn(data, user, req.token)));
  } catch (x) {
    return out_(fail_(x.code || (/lock/i.test(x.message) ? 'SERVER_BUSY' : 'SERVER_ERROR'), x.message));
  } finally {
    lock.releaseLock();
  }
}

function handler_(action) {
  if (HANDLERS[action]) return HANDLERS[action];
  const m = /^(create|update|delete)(\w+)$/.exec(action);
  if (m && SCHEMA[m[2]]) return function (d, u) { return crud_(m[1], m[2], d, u); };
  return null;
}
function ok_(data) { return { status: 'success', data: data }; }
function fail_(code, message) { return { status: 'error', code: code, message: message }; }
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function err_(code, message) { const e = new Error(message); e.code = code; return e; }
function sesi_(token) { if (!token) return null; const v = CacheService.getScriptCache().get('sesi_' + token); return v ? JSON.parse(v) : null; }

/* ===== CRUD GENERIK (berbasis nama kolom) ===== */
function crud_(op, n, d, u) {
  if (op === 'create') {
    const row = bersihkan_(n, d, true);
    if ('userId' in SCHEMA[n] && u) row.userId = u.id;
    return tanpaPass_(n, insert_(n, row));
  }
  const id = String(d.id || '');
  const lama = readAll_(n).filter(function (r) { return r.id === id; })[0];
  if (!lama || !milik_(n, lama, u)) throw err_('NOT_FOUND', 'Data tidak ditemukan.');
  if (op === 'update') return tanpaPass_(n, updateRow_(n, id, bersihkan_(n, d, false)));
  deleteRow_(n, id);
  return { id: id };
}
function bersihkan_(n, d, baru) {
  const cols = SCHEMA[n], out = {};
  Object.keys(cols).forEach(function (k) {
    if (k === 'id' || k === 'createdAt' || k === 'userId') return;
    const wajib = cols[k].slice(-1) === '!', tipe = cols[k].replace('!', '');
    if (!(k in d)) { if (baru && wajib) throw err_('INVALID_DATA', label_(k) + ' wajib diisi.'); return; }
    let v = d[k] === null || d[k] === undefined ? '' : d[k];
    if (typeof v === 'string') v = v.trim();
    if (wajib && v === '') throw err_('INVALID_DATA', label_(k) + ' wajib diisi.');
    if (tipe === 'number' && v !== '') {
      v = Number(v);
      if (isNaN(v)) throw err_('INVALID_DATA', label_(k) + ' harus berupa angka.');
      if (v < 0) throw err_('INVALID_DATA', label_(k) + ' tidak boleh minus.');
    }
    if (tipe === 'bool') v = isTrue_(v);
    if (tipe.indexOf('enum:') === 0 && v !== '' && tipe.slice(5).split('|').indexOf(String(v)) < 0) throw err_('INVALID_DATA', label_(k) + ' tidak valid.');
    if (tipe === 'date' && v !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw err_('INVALID_DATA', label_(k) + ' harus berformat tanggal.');
    if (tipe === 'image' && /^data:/.test(v)) v = simpanFile_(v, n + '-' + k + '-' + Date.now());
    out[k] = v;
  });
  return out;
}
function milik_(n, r, u) { return !('userId' in SCHEMA[n]) || !u || u.role === 'admin' || String(r.userId) === String(u.id); }
function tanpaPass_(n, r) { const o = {}; Object.keys(r).forEach(function (k) { if (SCHEMA[n][k] !== 'password') o[k] = r[k]; }); return o; }
function bacaUntuk_(n, u) { return readAll_(n).filter(function (r) { return milik_(n, r, u); }).map(function (r) { return tanpaPass_(n, r); }); }
function label_(k) { const s = k.replace(/([A-Z])/g, ' $1').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }
function isTrue_(v) { return v === true || v === 1 || String(v).toLowerCase() === 'true' || v === '1'; }

/* ===== AKSES SHEET (batch, jangan diubah) ===== */
function sheet_(n) {
  const sh = SpreadsheetApp.getActive().getSheetByName(n);
  if (!sh) throw err_('SHEET_NOT_FOUND', 'Sheet "' + n + '" belum ada. Jalankan setupAwal di Apps Script.');
  return sh;
}
function header_(sh) { return sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(String); }
function readAll_(n) {
  const sh = sheet_(n), last = sh.getLastRow(), head = header_(sh);
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, head.length).getValues()
    .filter(function (r) { return r.join('') !== ''; })
    .map(function (r) { return keObjek_(n, head, r); });
}
function keObjek_(n, head, r) {
  const o = {};
  Object.keys(SCHEMA[n]).forEach(function (k) { const i = head.indexOf(k); o[k] = baca_(SCHEMA[n][k], i < 0 ? '' : r[i]); });
  return o;
}
function baca_(t, v) {
  const tipe = t.replace('!', '');
  if (v instanceof Date) return tipe === 'date' ? Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd') : v.toISOString();
  if (tipe === 'number') return Number(v) || 0;
  if (tipe === 'bool') return isTrue_(v);
  return String(v);
}
function tulis_(v) {
  if (v === true) return 'true';
  if (v === false) return 'false';
  const s = v === null || v === undefined ? '' : String(v);
  return s.charAt(0) === '=' ? "'" + s : s; // cegah teks dianggap rumus
}
function insert_(n, obj) {
  const sh = sheet_(n), head = header_(sh);
  const row = Object.assign({}, obj, { id: n.slice(0, 3).toUpperCase() + '-' + Utilities.getUuid().slice(0, 8), createdAt: new Date().toISOString() });
  sh.appendRow(head.map(function (h) { return tulis_(row[h]); }));
  return keObjek_(n, head, head.map(function (h) { return row[h] === undefined ? '' : row[h]; }));
}
function cariBaris_(sh, head, id) {
  const last = sh.getLastRow(), c = head.indexOf('id');
  if (last < 2 || c < 0) return -1;
  const ids = sh.getRange(2, c + 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); });
  const i = ids.indexOf(String(id));
  return i < 0 ? -1 : i + 2;
}
function updateRow_(n, id, patch) {
  const sh = sheet_(n), head = header_(sh), baris = cariBaris_(sh, head, id);
  if (baris < 0) throw err_('NOT_FOUND', 'Data tidak ditemukan.');
  const rng = sh.getRange(baris, 1, 1, head.length), cur = rng.getValues()[0];
  const boleh = function (h) { return h in patch && h !== 'id' && h !== 'createdAt'; };
  rng.setValues([head.map(function (h, i) { return boleh(h) ? tulis_(patch[h]) : cur[i]; })]);
  return keObjek_(n, head, head.map(function (h, i) { return boleh(h) ? patch[h] : cur[i]; }));
}
function deleteRow_(n, id) {
  const sh = sheet_(n), baris = cariBaris_(sh, header_(sh), id);
  if (baris < 0) throw err_('NOT_FOUND', 'Data tidak ditemukan.');
  sh.deleteRow(baris);
}

/* ===== UPLOAD FILE KE DRIVE ===== */
function simpanFile_(dataUrl, nama) {
  const m = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!m) throw err_('INVALID_DATA', 'File tidak valid.');
  const it = DriveApp.getFoldersByName(APP_NAME + '_Uploads');
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(APP_NAME + '_Uploads');
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nama));
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (x) {}
  return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1000';
}

/* ===== SETUP & DIAGNOSTIK (jalankan dari editor Apps Script) ===== */
function setupAwal() {
  const ss = SpreadsheetApp.getActive();
  ss.rename(APP_NAME + ' · Database');
  Object.keys(SCHEMA).forEach(function (n) {
    const sh = ss.getSheetByName(n) || ss.insertSheet(n);
    const head = sh.getLastColumn() ? header_(sh).filter(String) : [];
    Object.keys(SCHEMA[n]).forEach(function (k) { if (head.indexOf(k) < 0) head.push(k); }); // tambah kolom baru, data lama aman
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#111827').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), head.length).setNumberFormat('@'); // semua teks: nol di depan & tanggal tidak berubah
    if (sh.getMaxColumns() > head.length) sh.deleteColumns(head.length + 1, sh.getMaxColumns() - head.length);
  });
  if (!readAll_('Users').some(function (u) { return u.username === 'admin'; })) {
    insert_('Users', { username: 'admin', password: '123', nama: 'Administrator', role: 'admin', aktif: true });
  }
  ['Sheet1', 'Lembar1'].forEach(function (nm) { const s = ss.getSheetByName(nm); if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s); });
  DriveApp.getRootFolder(); // minta izin Drive sekarang (kontrak punya kolom foto)
  Logger.log('✅ setupAwal selesai. Login awal: admin / 123');
}
function status_() {
  const ss = SpreadsheetApp.getActive();
  const hilang = Object.keys(SCHEMA).filter(function (n) { return !ss.getSheetByName(n); });
  return { app: KONTRAK.app, version: APP_VERSION, sheetsOk: hilang.length === 0, missingSheets: hilang };
}
function cekSistem() {
  const s = status_();
  Logger.log('Aplikasi: ' + APP_NAME + ' · versi backend ' + s.version);
  Logger.log(s.sheetsOk ? '✅ Semua sheet ada' : '❌ Sheet belum ada: ' + s.missingSheets.join(', ') + ' → jalankan setupAwal');
  if (s.sheetsOk) Logger.log(readAll_('Users').some(function (u) { return u.role === 'admin' && u.aktif; }) ? '✅ Ada akun admin aktif' : '❌ Tidak ada admin aktif → jalankan setupAwal');
  Logger.log('ℹ️ Setelah mengubah kode: Deploy → Manage deployments → ✏️ → Version: New version → Deploy');
}
