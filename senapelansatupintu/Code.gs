/*************************************************************
 * BACKEND — Pusat Data SenapelanApp (v1 — Beta)
 * Spreadsheet ID : 1OWJ28TvQpfoNczXFWS5un4x2jgHOF5Ig2giRXWyBBSg
 * Drive Folder   : 1rzgii2AnSq2VJLXEce3Nc9Kn9PG_dwyn
 *
 * Fitur v5:
 * - Master dinamis (scan semua sheet MASTER_*)
 * - Tahun Form + validasi tanggal
 * - Kategori Form (MASTER_KATEGORI)
 * - Dropdown (manual / otomatis dari master, opsi centang)
 * - Link Form (slug, aktif, expired, resolve)
 * - User Target (USER_TARGET) per form
 * - Judul Baku (MASTER_JUDUL_FORM)
 * - Sistem Poin (pengisi + verifikator + reversal)
 * - Leaderboard + riwayat poin
 * - Profile Edit Token (Opsi B) — read-only default, token 10 menit sliding
 * - Icon Menu Utama (MENU_UTAMA)
 *************************************************************/

const SPREADSHEET_ID  = '1OWJ28TvQpfoNczXFWS5un4x2jgHOF5Ig2giRXWyBBSg';
const DRIVE_FOLDER_ID = '1rzgii2AnSq2VJLXEce3Nc9Kn9PG_dwyn';
const PROFILE_PHOTO_ROOT_FOLDER_ID = '1iP6jr0N0NgrcUy_FpTOB1iy36iE0_SD1';

/* ===== ROLE ===== */
const ROLE_SUPER = 'Super Admin';
const ROLE_ADMIN = 'Admin';
const ROLE_USER  = 'User';
const ROLE_LEVEL = { 'Super Admin': 3, 'Admin': 2, 'User': 1 };

/* ===== PROFILE EDIT TOKEN ===== */
const PROFILE_EDIT_TTL = 600; // 10 menit (detik)

/* ===== HEADER SHEET ===== */
const HEADER_USERS = [
  'ID_USER','USERNAME','PASSWORD','NAMA_LENGKAP','NIP','PANGKAT_GOL',
  'JABATAN','INSTANSI','WILAYAH','NO_HP','EMAIL','STATUS_AKUN',
  'TGL_DIBUAT','TERAKHIR_LOGIN','FOTO_PROFIL','CATATAN','HAK_AKSES'
];

const HEADER_MASTER_PEGAWAI = [
  'NIP','USERNAME','NAMA','JABATAN','INSTANSI','TIPE_INSTANSI',
  'URUTAN_JABATAN','PANGKAT_GOL','WILAYAH','STATUS_AKUN',
  'STATUS_HIRARKI','FOTO_PROFIL','UPDATED_AT'
];

const HEADER_MENU = [
  'ID','NAMA_MENU','LINK_MENU','ICON_URL','URUTAN',
  'HAK_AKSES','TARGET_INSTANSI','TARGET_JABATAN','TARGET_USERNAME'
];

const HEADER_APLIKASI = [
  'ID','NAMA_APLIKASI','LINK_APLIKASI','ICON_URL','URUTAN',
  'HAK_AKSES','TARGET_INSTANSI','TARGET_JABATAN','TARGET_USERNAME'
];

const HEADER_INSTANSI = ['URUTAN','NAMA_INSTANSI','TIPE'];
const HEADER_JABATAN  = ['TIPE','URUTAN','NAMA_JABATAN'];
const HEADER_PANGKAT  = ['KATEGORI','URUTAN','LABEL'];
const HEADER_WILAYAH  = ['URUTAN','NAMA_WILAYAH'];
const HEADER_KASUS    = ['URUTAN','KATEGORI','NAMA_KASUS'];
const HEADER_KATEGORI = ['URUTAN','NAMA_KATEGORI','ICON'];
const HEADER_JUDUL_FORM = ['URUTAN','JUDUL','KATEGORI_DEFAULT','TAHUN_DEFAULT','DIBUAT_OLEH','TANGGAL','STATUS'];
const HEADER_MENU_UTAMA = ['KEY','ICON_URL','URUTAN'];
const HEADER_SETTINGS = ['KEY','VALUE'];
const HEADER_LOGIN_LINKS = ['KEY','VALUE'];

const HEADER_LOG = [
  'TIMESTAMP','USERNAME','NAMA_USER','ROLE','ACTION','ENTITY','ENTITY_ID',
  'FORM_ID','FORM_JUDUL','DETAIL','BEFORE','AFTER','STATUS'
];

const HEADER_FORMS = [
  'ID','JUDUL','DESKRIPSI','THUMBNAIL_URL','STATUS',
  'INSTANSI_TARGET','BUTUH_VERIFIKASI','PEGAWAI_PENANGGUNG_JAWAB',
  'VERIFIKATOR_1','VERIFIKATOR_2','VERIFIKATOR_3',
  'CREATED_AT','CREATED_BY','UPDATED_AT',
  'SLUG','LINK_AKTIF','LINK_EXPIRED',
  'TAHUN','KATEGORI','POIN_DASAR',
  'USER_TARGET'
];

const HEADER_FIELDS = [
  'FORM_ID','URUTAN','LABEL','TIPE','WAJIB','OPSI',
  'UPLOAD_TIPE','UPLOAD_MAX_FILE','PETA_CFG',
  'DROPDOWN_MODE','DROPDOWN_SOURCE','DROPDOWN_VALUE_FIELD','DROPDOWN_LABEL_FIELD',
  'OPSI_DROPDOWN','POIN_FIELD'
];

const HEADER_SUBMISSIONS = [
  'ID','FORM_ID','USERNAME_PENGISI','NAMA_PENGISI','DATA_JSON','STATUS',
  'PENANGGUNG_JAWAB','VERIFIKATOR_1','VERIFIKATOR_2','VERIFIKATOR_3',
  'STATUS_V1','STATUS_V2','STATUS_V3','CREATED_AT','UPDATED_AT','CATATAN_ADMIN',
  'POIN_TOTAL','POIN_DETAIL'
];

const HEADER_POINT = [
  'TIMESTAMP','USERNAME','NAMA_USER','ROLE','INSTANSI','TIPE_INSTANSI','TAHUN',
  'FORM_ID','FORM_JUDUL','SUBMISSION_ID','POIN','JENIS','KETERANGAN'
];

/* ===== SEED MASTER ===== */
const SEED_INSTANSI = [
  [1,'Kecamatan Senapelan','KECAMATAN'],
  [2,'Kelurahan Kampung Bandar','KELURAHAN'],
  [3,'Kelurahan Kampung Baru','KELURAHAN'],
  [4,'Kelurahan Kampung Dalam','KELURAHAN'],
  [5,'Kelurahan Padang Bulan','KELURAHAN'],
  [6,'Kelurahan Padang Terubuk','KELURAHAN'],
  [7,'Kelurahan Sago','KELURAHAN']
];

const SEED_JABATAN = [
  ['KECAMATAN',1,'Camat'],
  ['KECAMATAN',2,'Sekretariat Kecamatan'],
  ['KECAMATAN',3,'Sub Bagian Umum'],
  ['KECAMATAN',4,'Sub Bagian Keuangan'],
  ['KECAMATAN',5,'Seksi Pemerintahan'],
  ['KECAMATAN',6,'Seksi Trantib'],
  ['KECAMATAN',7,'Seksi PPM'],
  ['KECAMATAN',8,'Seksi Kesos'],
  ['KECAMATAN',9,'Seksi Pelayanan Terpadu'],
  ['KECAMATAN',10,'Pelaksana'],
  ['KECAMATAN',11,'Staf'],
  ['KECAMATAN',12,'PPPK Penuh Waktu'],
  ['KECAMATAN',13,'PPPK Paruh Waktu'],
  ['KECAMATAN',14,'Pegawai NIB'],
  ['KELURAHAN',1,'Lurah'],
  ['KELURAHAN',2,'Sekretaris Lurah'],
  ['KELURAHAN',3,'Kasi Pemerintahan'],
  ['KELURAHAN',4,'Kasi Trantib'],
  ['KELURAHAN',5,'Kasi PPM'],
  ['KELURAHAN',6,'Kasi Kesos'],
  ['KELURAHAN',7,'Staf'],
  ['KELURAHAN',8,'PPPK Penuh Waktu'],
  ['KELURAHAN',9,'PPPK Paruh Waktu'],
  ['KELURAHAN',10,'Pegawai NIB']
];

const SEED_PANGKAT = [
  ['PNS',1,'Juru Muda (I/a)'],
  ['PNS',2,'Juru Muda Tingkat I (I/b)'],
  ['PNS',3,'Juru (I/c)'],
  ['PNS',4,'Juru Tingkat I (I/d)'],
  ['PNS',5,'Pengatur Muda (II/a)'],
  ['PNS',6,'Pengatur Muda Tingkat I (II/b)'],
  ['PNS',7,'Pengatur (II/c)'],
  ['PNS',8,'Pengatur Tingkat I (II/d)'],
  ['PNS',9,'Penata Muda (III/a)'],
  ['PNS',10,'Penata Muda Tingkat I (III/b)'],
  ['PNS',11,'Penata (III/c)'],
  ['PNS',12,'Penata Tingkat I (III/d)'],
  ['PNS',13,'Pembina (IV/a)'],
  ['PNS',14,'Pembina Tingkat I (IV/b)'],
  ['PNS',15,'Pembina Utama Muda (IV/c)'],
  ['PNS',16,'Pembina Utama Madya (IV/d)'],
  ['PNS',17,'Pembina Utama (IV/e)'],
  ['PPPK',1,'Pengatur Muda V'],
  ['PPPK',2,'Penata Muda IX'],
  ['PPPK',3,'Pembina XIII']
];

const SEED_WILAYAH = [
  [1,'Kecamatan Senapelan']
];

const SEED_KASUS = [
  [1,'BENCANA ALAM','Banjir'], [2,'BENCANA ALAM','Gempa Bumi'],
  [3,'BENCANA ALAM','Tanah Longsor'], [4,'BENCANA ALAM','Kebakaran'],
  [5,'BENCANA ALAM','Angin Puting Beliung'], [6,'BENCANA ALAM','Kekeringan'],
  [7,'BENCANA ALAM','Letusan Gunung Berapi'], [8,'BENCANA ALAM','Tsunami'],
  [9,'BENCANA ALAM','Abrasi / Erosi Pantai'],
  [10,'NON-BENCANA','Kecelakaan'], [11,'NON-BENCANA','Kerusuhan'],
  [12,'NON-BENCANA','Konflik Sosial'], [13,'NON-BENCANA','Pencemaran Lingkungan'],
  [14,'NON-BENCANA','Kebakaran Lahan'], [15,'NON-BENCANA','Gagal Teknologi'],
  [16,'SOSIAL','Wabah Penyakit'], [17,'SOSIAL','Kelaparan / Krisis Pangan'],
  [18,'SOSIAL','Gangguan Ketertiban'], [19,'LAINNYA','Lainnya']
];

const SEED_KATEGORI = [
  [1,'Pendidikan','🎓'],
  [2,'Kesehatan','🏥'],
  [3,'Pekerjaan Umum','🛣️'],
  [4,'Perumahan Rakyat','🏘️'],
  [5,'Trantibumlinmas','🚨'],
  [6,'Sosial','🤝']
];

const SEED_MENU_UTAMA = [
  ['profile',     '👤', 1],
  ['peringkat',   '🏆', 2],
  ['datapegawai', '🏛️', 3],
  ['editorLogin', '🛠️', 4],
  ['aplikasi',    '📱', 5],
  ['editor',      '⚙️', 6]
];

/* ============================================================
   HELPER UMUM
   ============================================================ */
function ss_() { return SpreadsheetApp.openById(SPREADSHEET_ID); }

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function nowStr_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
}

function roleLevel_(role) { return ROLE_LEVEL[String(role||'').trim()] || 0; }
function isSuperAdmin_(u) { return String(u && u.HAK_AKSES||'').trim() === ROLE_SUPER; }
function isAdmin_(u) { return roleLevel_(u && u.HAK_AKSES) >= 2; }
function isUser_(u) { return roleLevel_(u && u.HAK_AKSES) >= 1; }
function hasRole_(u, role) { return roleLevel_(u && u.HAK_AKSES) >= roleLevel_(role); }

function readObjects_(sheetName) {
  const sh = ss_().getSheetByName(sheetName);
  if (!sh) return [];
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const header = values[0].map(String);
  return values.slice(1).map(row => {
    const o = {};
    header.forEach((h, i) => o[h] = row[i]);
    return o;
  });
}

function findRowByCol_(sheetName, colName, value) {
  const sh = ss_().getSheetByName(sheetName);
  if (!sh) return -1;
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const idx = header.indexOf(colName);
  if (idx < 0) return -1;
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][idx]) === String(value)) return i + 1;
  }
  return -1;
}

function findRowByUsername_(sheetName, username) {
  return findRowByCol_(sheetName, 'USERNAME', username);
}

function writeLog_(entry) {
  try {
    const sh = ensureSheet_('LOG', HEADER_LOG).sheet;
    sh.appendRow([
      nowStr_(),
      entry.username || '',
      entry.nama_user || '',
      entry.role || '',
      entry.action || '',
      entry.entity || '',
      entry.entity_id || '',
      entry.form_id || '',
      entry.form_judul || '',
      entry.detail || '',
      entry.before ? JSON.stringify(entry.before) : '',
      entry.after ? JSON.stringify(entry.after) : '',
      entry.status || 'OK'
    ]);
  } catch (err) { console.warn('Log gagal:', err.message); }
}

function getOrCreateSubFolder_(namaFolder) {
  const parent = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  const safe = sanitizePath_(namaFolder || 'UMUM');
  const it = parent.getFoldersByName(safe);
  if (it.hasNext()) return it.next();
  return parent.createFolder(safe);
}

// Folder foto profil khusus: root tetap, subfolder dipisah per username.
function getOrCreateProfilePhotoFolder_(username) {
  const parent = DriveApp.getFolderById(PROFILE_PHOTO_ROOT_FOLDER_ID);
  const safe = sanitizePath_(username || 'UMUM');
  const it = parent.getFoldersByName(safe);
  if (it.hasNext()) return it.next();
  return parent.createFolder(safe);
}

function sanitizePath_(s) {
  return (s || 'file').toString().replace(/[\\\/:*?"<>|]/g, '_').trim() || 'file';
}

function sanitizeSheetName_(s) {
  return (s || 'FORM').toString().replace(/[\\\/\*\?\:\[\]]/g, '_').trim().substring(0, 90) || 'FORM';
}

function uploadDataUrl_(dataUrl, namaFolder, profilePhotoRootId) {
  const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl || '');
  if (!m) throw new Error('Format dataUrl tidak valid');
  const mime = m[1];
  const b64 = m[2].replace(/\s/g, '');
  const bytes = Utilities.base64Decode(b64);
  if (!bytes || !bytes.length) throw new Error('File kosong');
  if (bytes.length > 10 * 1024 * 1024) throw new Error('File maks 10 MB');
  let ext = 'bin';
  if (mime.indexOf('jpeg') >= 0 || mime.indexOf('jpg') >= 0) ext = 'jpg';
  else if (mime.indexOf('png') >= 0) ext = 'png';
  else if (mime.indexOf('gif') >= 0) ext = 'gif';
  else if (mime.indexOf('webp') >= 0) ext = 'webp';
  else if (mime.indexOf('pdf') >= 0) ext = 'pdf';
  else if (mime.indexOf('mp4') >= 0) ext = 'mp4';
  else if (mime.indexOf('quicktime') >= 0) ext = 'mov';
  else if (mime.indexOf('webm') >= 0) ext = 'webm';
  const fname = sanitizePath_('file') + '_' + Date.now() + '.' + ext;
  const blob = Utilities.newBlob(bytes, mime, fname);
  const folder = profilePhotoRootId
    ? getOrCreateProfilePhotoFolder_(namaFolder)
    : getOrCreateSubFolder_(namaFolder);
  const file = folder.createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch(_) {}
  return {
    url: 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w800',
    id: file.getId(),
    name: file.getName()
  };
}

function trashFileByUrl_(url) {
  if (!url) return null;
  let id = '';
  let m = url.match(/[?&]id=([^&]+)/);
  if (m && m[1]) id = m[1];
  else { m = url.match(/\/d\/([^/]+)/); if (m && m[1]) id = m[1]; }
  if (!id) return null;
  try { DriveApp.getFileById(id).setTrashed(true); return id; } catch(_) { return null; }
}

function generateCaptcha_() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const id = 'cap_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
  try { CacheService.getScriptCache().put(id, code, 300); } catch(_) {}
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="46" viewBox="0 0 120 46">'
    + '<rect width="120" height="46" fill="#0e2247" rx="8"/>'
    + '<text x="60" y="32" font-family="monospace" font-size="24" font-weight="800" '
    + 'fill="#34d399" text-anchor="middle" letter-spacing="4">' + code + '</text>'
    + '<line x1="10" y1="10" x2="110" y2="40" stroke="#22d3ee" stroke-width="1" opacity="0.5"/>'
    + '<line x1="10" y1="36" x2="110" y2="12" stroke="#6366f1" stroke-width="1" opacity="0.5"/>'
    + '</svg>';
  return { id, svg: 'data:image/svg+xml;base64,' + Utilities.base64Encode(svg) };
}

function verifyCaptcha_(id, answer) {
  if (!id || !answer) return false;
  try {
    const code = CacheService.getScriptCache().get(id);
    if (!code) return false;
    const ok = String(code).toUpperCase() === String(answer).trim().toUpperCase();
    if (ok) CacheService.getScriptCache().remove(id);
    return ok;
  } catch(_) { return false; }
}

function hashPassword_(password, salt) {
  const raw = String(password || '') + '::' + String(salt || SPREADSHEET_ID);
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
  return bytes.map(b => ('0' + (b & 0xFF).toString(16)).slice(-2)).join('');
}

function safeNumber_(val) {
  if (val === null || val === undefined) return '';
  const s = String(val);
  if (/^0\d+/.test(s)) return "'" + s;
  return s;
}

function serializeValue_(f, v) {
  if (v === null || v === undefined) return '';
  if (f.TIPE === 'angka') return safeNumber_(v);
  if (f.TIPE === 'upload') {
    if (Array.isArray(v)) return v.map(x => x.url || x).join(' | ');
    return String(v);
  }
  if (f.TIPE === 'peta') return typeof v === 'object' ? JSON.stringify(v) : String(v);
  return String(v);
}

function invalidateEnsureCache_() {
  try { CacheService.getScriptCache().remove('ensure_all_v1'); } catch(_) {}
}

function getUserInfo_(username) {
  const r = findRowByUsername_('USERS', username);
  if (r < 0) return null;
  const sh = ss_().getSheetByName('USERS');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const obj = {};
  header.forEach((h, i) => obj[h] = values[r - 1][i]);
  delete obj.PASSWORD;
  return obj;
}

function verifyPasswordValue_(input, stored, username) {
  if (!stored) return false;
  if (/^[0-9a-f]{64}$/i.test(stored)) return hashPassword_(input, username) === stored;
  return input === stored;
}

function makeSlug_(text) {
  return String(text || 'form')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 60) || 'form';
}

function generateUniqueSlug_(judul, excludeId) {
  const forms = readObjects_('FORMS');
  const base = makeSlug_(judul);
  let slug = base;
  let n = 1;
  const taken = {};
  forms.forEach(f => {
    if (String(f.ID) === String(excludeId)) return;
    if (f.SLUG) taken[String(f.SLUG).toLowerCase()] = true;
  });
  while (taken[slug.toLowerCase()]) {
    n++;
    slug = base + '-' + n;
  }
  return slug;
}

/* ============================================================
   PROFILE EDIT TOKEN (Opsi B)
   ============================================================ */
function profileTokenKey_(username) {
  return 'profile_edit_' + String(username || '').toLowerCase();
}

function startProfileEdit_(b) {
  const username = (b.username || '').trim();
  const password = (b.password || '').trim();
  if (!username || !password) return { ok:false, error:'Username & password wajib' };
  const v = verifyPassword_({ username, password });
  if (!v.valid) return { ok:false, error:'Password salah' };

  const token = 'pt_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
  try {
    const cache = CacheService.getScriptCache();
    cache.put(profileTokenKey_(username), token, PROFILE_EDIT_TTL);
    cache.put('profile_token_' + token, username.toLowerCase(), PROFILE_EDIT_TTL);
  } catch(_) {}
  writeLog_({ username, nama_user: '', role: '', action:'PROFILE_EDIT_START', entity:'USER', entity_id: username,
    detail:'Edit profil dimulai (token 10 menit)', status:'OK' });
  return { ok:true, token, expiresIn: PROFILE_EDIT_TTL };
}

function stopProfileEdit_(b) {
  const username = (b.username || '').trim();
  const token = (b.token || '').trim();
  if (!username) return { ok:false, error:'username wajib' };
  try {
    const cache = CacheService.getScriptCache();
    const cur = cache.get(profileTokenKey_(username));
    if (!token || cur === token) {
      cache.remove(profileTokenKey_(username));
      if (token) cache.remove('profile_token_' + token);
    }
  } catch(_) {}
  writeLog_({ username, nama_user: '', role: '', action:'PROFILE_EDIT_END', entity:'USER', entity_id: username,
    detail:'Edit profil selesai', status:'OK' });
  return { ok:true, message:'Mode edit ditutup' };
}

function isValidProfileToken_(username, token) {
  if (!username || !token) return false;
  try {
    const cache = CacheService.getScriptCache();
    const stored = cache.get(profileTokenKey_(username));
    return stored && String(stored) === String(token);
  } catch(_) { return false; }
}

function touchProfileToken_(username) {
  try {
    const cache = CacheService.getScriptCache();
    const token = cache.get(profileTokenKey_(username));
    if (token) cache.put(profileTokenKey_(username), token, PROFILE_EDIT_TTL);
  } catch(_) {}
}

/* ============================================================
   SETUP — ensureSheet, ensureAll, cleanup, sync master
   ============================================================ */
function ensureSheet_(name, header) {
  const ss = ss_();
  let sh = ss.getSheetByName(name);
  let created = false, addedCols = [], reordered = false;

  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, header.length).setValues([header]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, header.length).setFontWeight('bold')
      .setBackground('#4f46e5').setFontColor('#ffffff');
    created = true;
    return { sheet: sh, created, addedCols, reordered };
  }

  const lastCol = Math.max(sh.getLastColumn(), 1);
  const cur = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);

  const missing = header.filter(h => cur.indexOf(h) === -1);
  if (missing.length) {
    sh.getRange(1, lastCol + 1, 1, missing.length).setValues([missing]);
    sh.getRange(1, lastCol + 1, 1, missing.length)
      .setFontWeight('bold').setBackground('#4f46e5').setFontColor('#ffffff');
    addedCols = missing;
  }

  const curAfter = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(String);
  const expected = header.filter(h => curAfter.indexOf(h) !== -1);
  const actual = curAfter.filter(h => header.indexOf(h) !== -1);
  if (expected.join('|') !== actual.join('|')) {
    const data = sh.getDataRange().getValues();
    const newHeader = header.slice();
    curAfter.forEach(h => { if (newHeader.indexOf(h) === -1) newHeader.push(h); });
    const newData = data.map(row => {
      const o = {};
      curAfter.forEach((h, i) => o[h] = row[i]);
      return newHeader.map(h => o[h] !== undefined ? o[h] : '');
    });
    sh.clear();
    sh.getRange(1, 1, newData.length, newHeader.length).setValues(newData);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, newHeader.length).setFontWeight('bold')
      .setBackground('#4f46e5').setFontColor('#ffffff');
    reordered = true;
  }

  return { sheet: sh, created, addedCols, reordered };
}

function ensureAll_() {
  const warnings = [];
  const sheets = [
    ['LOGIN', HEADER_USERS], ['USERS', HEADER_USERS],
    ['MASTER_PEGAWAI', HEADER_MASTER_PEGAWAI],
    ['MENU', HEADER_MENU], ['APLIKASI', HEADER_APLIKASI],
    ['MASTER_INSTANSI', HEADER_INSTANSI], ['MASTER_JABATAN', HEADER_JABATAN],
    ['MASTER_PANGKAT', HEADER_PANGKAT], ['MASTER_WILAYAH', HEADER_WILAYAH],
    ['MASTER_KASUS', HEADER_KASUS], ['MASTER_KATEGORI', HEADER_KATEGORI],
    ['MASTER_JUDUL_FORM', HEADER_JUDUL_FORM],
    ['MENU_UTAMA', HEADER_MENU_UTAMA],
    ['SETTINGS', HEADER_SETTINGS], ['THEMES', HEADER_THEMES],
    ['LOGIN_LINKS', HEADER_LOGIN_LINKS],
    ['LOG', HEADER_LOG], ['FORMS', HEADER_FORMS],
    ['FORM_FIELDS', HEADER_FIELDS], ['SUBMISSIONS', HEADER_SUBMISSIONS],
    ['POINT', HEADER_POINT]
  ];

  sheets.forEach(([name, header]) => {
    const res = ensureSheet_(name, header);
    if (res.created) warnings.push({ level:'warn', code:'SHEET_CREATED', sheet:name, detail:'Sheet dibuat otomatis' });
    if (res.addedCols.length) warnings.push({ level:'warn', code:'HEADER_ADDED', sheet:name, detail:'Kolom ditambahkan: ' + res.addedCols.join(', ') });
    if (res.reordered) warnings.push({ level:'warn', code:'HEADER_REORDERED', sheet:name, detail:'Urutan header disesuaikan' });
  });

  seedIfEmpty_('MASTER_INSTANSI', SEED_INSTANSI);
  seedIfEmpty_('MASTER_JABATAN', SEED_JABATAN);
  seedIfEmpty_('MASTER_PANGKAT', SEED_PANGKAT);
  seedIfEmpty_('MASTER_WILAYAH', SEED_WILAYAH);
  seedIfEmpty_('MASTER_KASUS', SEED_KASUS);
  seedIfEmpty_('MASTER_KATEGORI', SEED_KATEGORI);
  seedIfEmpty_('MENU_UTAMA', SEED_MENU_UTAMA);

  const cleanup = cleanupData_();
  warnings.push(...cleanup);

  const sync = syncMasterPegawai_();
  if (sync.changed) warnings.push({ level:'info', code:'MASTER_PEGAWAI_SYNC', detail: sync.detail });

  ensureSetting_('BRAND_ICON', '');
  ensureSetting_('WALPAPER_VIDEO_LOGIN', '');
  ensureSetting_('ACTIVE_THEME_CSS', 'shared.css');
  ensureLoginLink_('PROFILE', '');
  ensureLoginLink_('PRESTASI', '');
  ensureLoginLink_('GALERI', '');

  return warnings;
}

function ensureAllCached_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('ensure_all_v1');
  if (cached) { try { return JSON.parse(cached); } catch(_) {} }
  const w = ensureAll_();
  try { cache.put('ensure_all_v1', JSON.stringify(w), 60); } catch(_) {}
  return w;
}

function seedIfEmpty_(sheetName, seed) {
  const sh = ss_().getSheetByName(sheetName);
  if (!sh || sh.getLastRow() >= 2) return;
  if (!seed || !seed.length) return;
  sh.getRange(2, 1, seed.length, seed[0].length).setValues(seed);
  writeLog_({ username:'SYSTEM', nama_user:'SYSTEM', role:'SYSTEM', action:'SEED', entity:sheetName, detail:'Seed ' + seed.length + ' baris', status:'OK' });
}

function ensureSetting_(key, defaultValue) {
  const sh = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet;
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === key) return values[i][1];
  }
  sh.appendRow([key, defaultValue]);
  return defaultValue;
}

function cleanupData_() {
  const warnings = [];
  const ss = ss_();

  const users = readObjects_('USERS');
  const logins = readObjects_('LOGIN');
  const userMap = {}, loginMap = {};
  users.forEach(u => userMap[String(u.USERNAME||'').toLowerCase()] = u);
  logins.forEach(l => loginMap[String(l.USERNAME||'').toLowerCase()] = l);

  const shL = ss.getSheetByName('LOGIN');
  Object.keys(userMap).forEach(k => {
    if (!loginMap[k]) {
      const u = userMap[k];
      const row = HEADER_USERS.map(h => u[h] !== undefined ? u[h] : '');
      shL.appendRow(row);
      warnings.push({ level:'warn', code:'LOGIN_SYNC', sheet:'LOGIN', detail:'User ' + u.USERNAME + ' ditambahkan ke LOGIN' });
    }
  });

  Object.keys(loginMap).forEach(k => {
    if (!userMap[k]) {
      const r = findRowByUsername_('LOGIN', loginMap[k].USERNAME);
      if (r > 0) {
        shL.deleteRow(r);
        warnings.push({ level:'warn', code:'LOGIN_CLEANUP', sheet:'LOGIN', detail:'User yatim ' + loginMap[k].USERNAME + ' dihapus dari LOGIN' });
      }
    }
  });

  const seen = {};
  const shU = ss.getSheetByName('USERS');
  const uVals = shU.getDataRange().getValues();
  const uHead = uVals[0].map(String);
  const iUser = uHead.indexOf('USERNAME');
  const iTgl = uHead.indexOf('TGL_DIBUAT');
  const dupRows = [];
  for (let i = 1; i < uVals.length; i++) {
    const un = String(uVals[i][iUser]||'').toLowerCase();
    if (!un) continue;
    if (seen[un] !== undefined) {
      const prevIdx = seen[un];
      const prevTgl = String(uVals[prevIdx][iTgl]||'');
      const curTgl = String(uVals[i][iTgl]||'');
      if (curTgl > prevTgl) { dupRows.push(prevIdx + 1); seen[un] = i; }
      else { dupRows.push(i + 1); }
    } else { seen[un] = i; }
  }
  dupRows.sort((a,b)=>b-a).forEach(r => {
    shU.deleteRow(r);
    warnings.push({ level:'warn', code:'USER_DUP', sheet:'USERS', detail:'Duplikat username dihapus (baris ' + r + ')' });
  });

  const mp = readObjects_('MASTER_PEGAWAI');
  const shM = ss.getSheetByName('MASTER_PEGAWAI');
  const mpVals = shM.getDataRange().getValues();
  const mpHead = mpVals[0].map(String);
  const iMpUser = mpHead.indexOf('USERNAME');
  const orphanRows = [];
  for (let i = 1; i < mpVals.length; i++) {
    const un = String(mpVals[i][iMpUser]||'').toLowerCase();
    if (un && !userMap[un]) orphanRows.push(i + 1);
  }
  orphanRows.sort((a,b)=>b-a).forEach(r => {
    shM.deleteRow(r);
    warnings.push({ level:'warn', code:'MASTER_PEGAWAI_ORPHAN', sheet:'MASTER_PEGAWAI', detail:'Baris yatim dihapus (baris ' + r + ')' });
  });

  ['MENU','APLIKASI'].forEach(sheetName => {
    const sh = ss.getSheetByName(sheetName);
    if (!sh) return;
    const vals = sh.getDataRange().getValues();
    const head = vals[0].map(String);
    const iId = head.indexOf('ID');
    const seenId = {};
    const dup = [];
    for (let i = 1; i < vals.length; i++) {
      const id = String(vals[i][iId]||'');
      if (!id) continue;
      if (seenId[id] !== undefined) dup.push(i + 1); else seenId[id] = i;
    }
    dup.sort((a,b)=>b-a).forEach(r => {
      sh.deleteRow(r);
      warnings.push({ level:'warn', code:'DUP_ID', sheet:sheetName, detail:'Duplikat ID dihapus (baris ' + r + ')' });
    });
  });

  const forms = readObjects_('FORMS');
  const formIds = {}; forms.forEach(f => formIds[String(f.ID)] = true);
  const shFF = ss.getSheetByName('FORM_FIELDS');
  const ffVals = shFF.getDataRange().getValues();
  const ffHead = ffVals[0].map(String);
  const iFfForm = ffHead.indexOf('FORM_ID');
  const ffOrphan = [];
  for (let i = 1; i < ffVals.length; i++) {
    const fid = String(ffVals[i][iFfForm]||'');
    if (fid && !formIds[fid]) ffOrphan.push(i + 1);
  }
  ffOrphan.sort((a,b)=>b-a).forEach(r => {
    shFF.deleteRow(r);
    warnings.push({ level:'warn', code:'FIELD_ORPHAN', sheet:'FORM_FIELDS', detail:'Field yatim dihapus (baris ' + r + ')' });
  });

  const shS = ss.getSheetByName('SUBMISSIONS');
  const sVals = shS.getDataRange().getValues();
  const sHead = sVals[0].map(String);
  const iSForm = sHead.indexOf('FORM_ID');
  const sOrphan = [];
  for (let i = 1; i < sVals.length; i++) {
    const fid = String(sVals[i][iSForm]||'');
    if (fid && !formIds[fid]) sOrphan.push(i + 1);
  }
  sOrphan.sort((a,b)=>b-a).forEach(r => {
    shS.deleteRow(r);
    warnings.push({ level:'warn', code:'SUBMISSION_ORPHAN', sheet:'SUBMISSIONS', detail:'Submission yatim dihapus (baris ' + r + ')' });
  });

  forms.forEach(f => {
    if (String(f.STATUS||'').toUpperCase() === 'PUBLISHED') {
      const sheetName = 'FORM_' + sanitizeSheetName_(f.JUDUL);
      if (!ss.getSheetByName(sheetName)) {
        const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === String(f.ID));
        ensureFormSheet_(f.JUDUL, fields);
        warnings.push({ level:'warn', code:'FORM_SHEET_CREATED', sheet:sheetName, detail:'Sheet form dibuat otomatis' });
      }
    }
  });

  // Auto-fill TAHUN form lama dari CREATED_AT
  const shForms = ss.getSheetByName('FORMS');
  const fVals = shForms.getDataRange().getValues();
  const fHead = fVals[0].map(String);
  const iFTahun = fHead.indexOf('TAHUN');
  const iFCreated = fHead.indexOf('CREATED_AT');
  if (iFTahun >= 0 && iFCreated >= 0) {
    for (let i = 1; i < fVals.length; i++) {
      if (!String(fVals[i][iFTahun]||'').trim()) {
        const created = String(fVals[i][iFCreated]||'');
        const y = created.substring(0, 4);
        if (/^\d{4}$/.test(y)) shForms.getRange(i + 1, iFTahun + 1).setValue(y);
        else shForms.getRange(i + 1, iFTahun + 1).setValue(String(new Date().getFullYear()));
      }
    }
  }

  return warnings;
}

function syncMasterPegawai_() {
  const ss = ss_();
  const sh = ensureSheet_('MASTER_PEGAWAI', HEADER_MASTER_PEGAWAI).sheet;
  const users = readObjects_('USERS');
  const jabatan = readObjects_('MASTER_JABATAN');
  const instansi = readObjects_('MASTER_INSTANSI');

  const instMap = {};
  instansi.forEach(i => instMap[String(i.NAMA_INSTANSI||'').toLowerCase()] = i);
  const jabMap = {};
  jabatan.forEach(j => {
    const key = String(j.TIPE||'').toUpperCase() + '|' + String(j.NAMA_JABATAN||'').toLowerCase();
    jabMap[key] = j;
  });

  const existing = readObjects_('MASTER_PEGAWAI');
  const existingByUser = {};
  existing.forEach(e => existingByUser[String(e.USERNAME||'').toLowerCase()] = e);

  const rows = [];
  let changed = false;
  const detailParts = [];

  users.forEach(u => {
    const un = String(u.USERNAME||'').trim();
    if (!un) return;
    const inst = instMap[String(u.INSTANSI||'').toLowerCase()] || {};
    const tipe = String(inst.TIPE||'').toUpperCase();
    const jab = jabMap[tipe + '|' + String(u.JABATAN||'').toLowerCase()] || {};
    const urutanJab = Number(jab.URUTAN || 999);
    const statusAkun = String(u.STATUS_AKUN||'AKTIF').toUpperCase();
    const statusHirarki = statusAkun === 'AKTIF' ? 'AKTIF' : 'NONAKTIF';

    const row = [
      u.NIP || '', un, u.NAMA_LENGKAP || '', u.JABATAN || '', u.INSTANSI || '',
      tipe, urutanJab, u.PANGKAT_GOL || '', u.WILAYAH || '',
      statusAkun, statusHirarki, u.FOTO_PROFIL || '', nowStr_()
    ];
    rows.push(row);

    const ex = existingByUser[un.toLowerCase()];
    if (!ex) { changed = true; detailParts.push('Tambah ' + un); }
    else {
      const exRow = [
        ex.NIP || '', ex.USERNAME || '', ex.NAMA || '', ex.JABATAN || '',
        ex.INSTANSI || '', ex.TIPE_INSTANSI || '', String(ex.URUTAN_JABATAN || ''),
        ex.PANGKAT_GOL || '', ex.WILAYAH || '', ex.STATUS_AKUN || '',
        ex.STATUS_HIRARKI || '', ex.FOTO_PROFIL || ''
      ];
      const curRow = row.slice(0, 12).map(String);
      if (exRow.join('|') !== curRow.join('|')) { changed = true; detailParts.push('Update ' + un); }
    }
  });

  const userSet = {};
  users.forEach(u => userSet[String(u.USERNAME||'').toLowerCase()] = true);
  const toDelete = [];
  existing.forEach((e, idx) => {
    if (!userSet[String(e.USERNAME||'').toLowerCase()]) toDelete.push(idx + 2);
  });
  toDelete.sort((a,b)=>b-a).forEach(r => { sh.deleteRow(r); changed = true; detailParts.push('Hapus yatim baris ' + r); });

  if (rows.length) {
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, HEADER_MASTER_PEGAWAI.length).clearContent();
    sh.getRange(2, 1, rows.length, HEADER_MASTER_PEGAWAI.length).setValues(rows);
  }

  return { changed, detail: detailParts.join('; ') || 'Tidak ada perubahan' };
}

function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    const name = sh.getName();
    const watched = ['MENU','APLIKASI','USERS','MASTER_PEGAWAI','LOGIN','FORMS','FORM_FIELDS','SUBMISSIONS','MASTER_KATEGORI','MASTER_JUDUL_FORM','MENU_UTAMA'];
    if (!watched.includes(name)) return;
    const row = e.range.getRow();
    const col = e.range.getColumn();
    const oldVal = e.oldValue || '';
    const newVal = e.value || '';
    if (String(oldVal) === String(newVal)) return;
    writeLog_({
      username: 'SYSTEM', nama_user: 'SYSTEM', role: 'SYSTEM',
      action: 'SHEET_EDIT', entity: name, entity_id: 'R' + row + 'C' + col,
      detail: 'Kolom ' + col + ' baris ' + row + ': "' + oldVal + '" → "' + newVal + '"',
      status: 'OK'
    });
  } catch(_) {}
}

function ensureFormSheet_(judulForm, fields) {
  const name = 'FORM_' + sanitizeSheetName_(judulForm);
  const header = ['ID_SUBMISSION','TIMESTAMP','USERNAME','NAMA_PENGISI','STATUS_VERIFIKASI'];
  (fields || []).forEach(f => header.push(f.LABEL));
  return ensureSheet_(name, header).sheet;
}

/* ============================================================
   AUTH
   ============================================================ */
function getCaptcha_(b) {
  const c = generateCaptcha_();
  return { ok:true, id: c.id, svg: c.svg };
}

function login_(b) {
  const username = (b.username || '').trim();
  const password = (b.password || '').trim();
  const captchaId = b.captchaId || '';
  const captchaAnswer = b.captchaAnswer || '';

  if (!username || !password) throw new Error('Username & password wajib');
  if (!verifyCaptcha_(captchaId, captchaAnswer)) throw new Error('Captcha salah atau kedaluwarsa');

  const sh = ss_().getSheetByName('LOGIN');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const iUser = header.indexOf('USERNAME');
  const iPass = header.indexOf('PASSWORD');
  const iStat = header.indexOf('STATUS_AKUN');
  const iLast = header.indexOf('TERAKHIR_LOGIN');

  for (let i = 1; i < values.length; i++) {
    if (String(values[i][iUser]).toLowerCase() === username.toLowerCase()) {
      const storedPass = String(values[i][iPass] || '');
      if (!verifyPasswordValue_(password, storedPass, username)) throw new Error('Password salah');
      if (iStat >= 0 && String(values[i][iStat]).toUpperCase() === 'NONAKTIF') throw new Error('Akun nonaktif');
      if (iLast >= 0) {
        sh.getRange(i + 1, iLast + 1).setValue(nowStr_());
        const rU = findRowByUsername_('USERS', username);
        if (rU > 0) {
          const shU = ss_().getSheetByName('USERS');
          const hU = shU.getDataRange().getValues()[0].map(String);
          const iLU = hU.indexOf('TERAKHIR_LOGIN');
          if (iLU >= 0) shU.getRange(rU, iLU + 1).setValue(nowStr_());
        }
      }
      const obj = {};
      header.forEach((h, k) => obj[h] = values[i][k]);
      delete obj.PASSWORD;
      writeLog_({
        username, nama_user: obj.NAMA_LENGKAP || '', role: obj.HAK_AKSES || '',
        action: 'LOGIN', entity: 'USER', entity_id: username,
        detail: 'Login berhasil', status: 'OK'
      });
      return { ok:true, data: obj };
    }
  }
  throw new Error('Username tidak ditemukan');
}

function verifyPassword_(b) {
  const username = (b.username || '').trim();
  const password = (b.password || '').trim();
  const sh = ss_().getSheetByName('LOGIN');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const iUser = header.indexOf('USERNAME');
  const iPass = header.indexOf('PASSWORD');
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][iUser]).toLowerCase() === username.toLowerCase()) {
      const ok = verifyPasswordValue_(password, String(values[i][iPass] || ''), username);
      return { ok:true, valid: ok, message: ok ? '' : 'Password salah' };
    }
  }
  return { ok:true, valid:false, message:'User tidak ditemukan' };
}

function syncSession_(b) {
  const username = (b.username || '').trim();
  if (!username) return { ok:false, error:'username wajib' };
  const u = getUserInfo_(username);
  if (!u) return { ok:false, error:'User tidak ditemukan' };
  return {
    ok: true,
    data: {
      username: u.USERNAME || username,
      nama_user: u.NAMA_LENGKAP || username,
      instansi: u.INSTANSI || '',
      jabatan: u.JABATAN || '',
      role: u.HAK_AKSES || 'User',
      wilayah: u.WILAYAH || ''
    }
  };
}

/* ============================================================
   USERS
   ============================================================ */
function getUsers_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  if (!isAdmin_(me)) throw new Error('Akses ditolak');
  const rows = readObjects_('USERS');
  rows.forEach(r => { delete r.PASSWORD; });
  return { ok:true, data: rows };
}

function getUser_(b) {
  const me = getUserInfo_((b.username || '').trim());
  const target = (b.target || b.username || '').trim();
  if (!me) throw new Error('Session tidak valid');
  if (!isAdmin_(me) && String(me.USERNAME||'').toLowerCase() !== target.toLowerCase()) throw new Error('Akses ditolak');
  const u = getUserInfo_(target);
  if (!u) throw new Error('User tidak ditemukan');
  return { ok:true, data: u };
}

function saveUser_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  if (!isSuperAdmin_(me)) throw new Error('Hanya Super Admin yang boleh mengelola akun');

  const payload = b.payload || {};
  const isEdit = !!b.isEdit;
  const username = (payload.USERNAME || '').trim();
  if (!username) throw new Error('USERNAME wajib');

  const shL = ss_().getSheetByName('LOGIN');
  const shU = ss_().getSheetByName('USERS');

  const existRow = findRowByUsername_('LOGIN', username);
  if (!isEdit && existRow > 0) throw new Error('Username sudah dipakai');

  let oldUser = '', rL = -1, rU = -1, oldRowL = null;
  if (isEdit) {
    oldUser = (b.oldUsername || username).trim();
    rL = findRowByUsername_('LOGIN', oldUser);
    rU = findRowByUsername_('USERS', oldUser);
    if (rL < 0 || rU < 0) throw new Error('User lama tidak ditemukan');
    if (oldUser.toLowerCase() !== username.toLowerCase()) {
      const dup = findRowByUsername_('LOGIN', username);
      if (dup > 0) throw new Error('Username sudah dipakai');
    }
    oldRowL = shL.getRange(rL, 1, 1, HEADER_USERS.length).getValues()[0];
  }

  const rowL = HEADER_USERS.map(h => payload[h] !== undefined ? payload[h] : '');
  const iPass = HEADER_USERS.indexOf('PASSWORD');
  const iTgl  = HEADER_USERS.indexOf('TGL_DIBUAT');
  const iId   = HEADER_USERS.indexOf('ID_USER');
  const iLast = HEADER_USERS.indexOf('TERAKHIR_LOGIN');
  const iStat = HEADER_USERS.indexOf('STATUS_AKUN');
  const iHak  = HEADER_USERS.indexOf('HAK_AKSES');

  const rawPass = payload.PASSWORD || '';
  if (rawPass) rowL[iPass] = hashPassword_(rawPass, username);

  if (!isEdit) {
    if (!rowL[iPass]) throw new Error('Password wajib untuk akun baru');
    if (!rowL[iTgl]) rowL[iTgl] = nowStr_();
    if (!rowL[iStat]) rowL[iStat] = 'AKTIF';
    if (!rowL[iId]) rowL[iId] = 'U' + Date.now();
    if (!rowL[iHak]) rowL[iHak] = ROLE_USER;

    shL.appendRow(rowL);
    shU.appendRow(rowL);
    writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
      action:'USER_ADD', entity:'USER', entity_id: username, detail:'Tambah user: ' + username, status:'OK' });
    invalidateEnsureCache_();
    return { ok:true, message:'User ditambahkan' };
  } else {
    if (!rowL[iPass]) rowL[iPass] = oldRowL[iPass];
    if (!rowL[iTgl]) rowL[iTgl] = oldRowL[iTgl];
    if (!rowL[iId]) rowL[iId] = oldRowL[iId];
    if (!rowL[iLast]) rowL[iLast] = oldRowL[iLast];
    if (!rowL[iStat]) rowL[iStat] = oldRowL[iStat] || 'AKTIF';
    if (!rowL[iHak]) rowL[iHak] = oldRowL[iHak] || ROLE_USER;

    shL.getRange(rL, 1, 1, HEADER_USERS.length).setValues([rowL]);
    shU.getRange(rU, 1, 1, HEADER_USERS.length).setValues([rowL]);
    writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
      action:'USER_EDIT', entity:'USER', entity_id: username, detail:'Edit user: ' + oldUser + ' -> ' + username,
      before: oldRowL, after: rowL, status:'OK' });
    invalidateEnsureCache_();
    return { ok:true, message:'User diperbarui' };
  }
}

function deleteUser_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  if (!isSuperAdmin_(me)) throw new Error('Hanya Super Admin yang boleh menghapus akun');

  const username = (b.target || b.username || '').trim();
  if (String(username).toLowerCase() === String(me.USERNAME).toLowerCase()) throw new Error('Tidak bisa menghapus akun sendiri');
  const rL = findRowByUsername_('LOGIN', username);
  const rU = findRowByUsername_('USERS', username);
  if (rL < 0 && rU < 0) throw new Error('User tidak ditemukan');

  const all = readObjects_('USERS');
  const superCount = all.filter(u => String(u.HAK_AKSES||'').trim() === ROLE_SUPER).length;
  const targetUser = all.find(u => String(u.USERNAME||'').toLowerCase() === username.toLowerCase());
  if (targetUser && String(targetUser.HAK_AKSES||'').trim() === ROLE_SUPER && superCount <= 1) {
    throw new Error('Minimal harus ada 1 Super Admin');
  }

  let fotoUrl = '';
  if (rU > 0) {
    const shU = ss_().getSheetByName('USERS');
    const h = shU.getDataRange().getValues()[0].map(String);
    const iF = h.indexOf('FOTO_PROFIL');
    if (iF >= 0) fotoUrl = shU.getRange(rU, iF + 1).getValue();
  }
  if (rL > 0) ss_().getSheetByName('LOGIN').deleteRow(rL);
  if (rU > 0) ss_().getSheetByName('USERS').deleteRow(rU);
  if (fotoUrl) trashFileByUrl_(fotoUrl);

  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'USER_DELETE', entity:'USER', entity_id: username,
    detail:'Hapus user: ' + username + (fotoUrl ? ' (foto di-trash)' : ''), status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, message:'User dihapus' };
}

function getProfile_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(b.requestedBy || username);
  const r = findRowByUsername_('USERS', username);
  if (r < 0) return { ok:true, data:{} };
  if (me && !isAdmin_(me) && String(me.USERNAME||'').toLowerCase() !== username.toLowerCase()) throw new Error('Akses ditolak');
  const sh = ss_().getSheetByName('USERS');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const obj = {};
  header.forEach((h, i) => obj[h] = values[r - 1][i]);
  delete obj.PASSWORD;
  return {
    ok:true,
    data: {
      NAMA: obj.NAMA_LENGKAP || '', NIP: obj.NIP || '', JABATAN: obj.JABATAN || '',
      PANGKAT_GOL: obj.PANGKAT_GOL || '', INSTANSI: obj.INSTANSI || '',
      WILAYAH: obj.WILAYAH || '', ALAMAT: obj.CATATAN || '',
      FOTO_URL: obj.FOTO_PROFIL || '', LOCKED: true, _RAW: obj
    }
  };
}

function saveProfile_(b) {
  const username = (b.username || '').trim();
  const token = (b.editToken || '').trim();
  const p = b.payload || {};
  const r = findRowByUsername_('USERS', username);
  if (r < 0) throw new Error('User tidak ditemukan');

  if (!isValidProfileToken_(username, token)) {
    return { ok:false, error:'Profil read-only. Klik Edit Profil dan masukkan password.' };
  }

  const sh = ss_().getSheetByName('USERS');
  const header = sh.getDataRange().getValues()[0].map(String);
  const set = (col, val) => { const i = header.indexOf(col); if (i >= 0) sh.getRange(r, i + 1).setValue(val); };

  let oldFoto = '';
  const iF = header.indexOf('FOTO_PROFIL');
  if (iF >= 0) oldFoto = sh.getRange(r, iF + 1).getValue();
  const before = {};
  header.forEach((h, i) => before[h] = sh.getRange(r, i + 1).getValue());

  set('NAMA_LENGKAP', p.NAMA || '');
  set('NIP', p.NIP || '');
  set('JABATAN', p.JABATAN || '');
  set('PANGKAT_GOL', p.PANGKAT_GOL || '');
  set('INSTANSI', p.INSTANSI || '');
  set('WILAYAH', p.WILAYAH || '');
  if (p.ALAMAT !== undefined) set('CATATAN', p.ALAMAT);
  if (p.FOTO_URL && p.FOTO_URL !== oldFoto) {
    set('FOTO_PROFIL', p.FOTO_URL);
    trashFileByUrl_(oldFoto);
  }

  const rL = findRowByUsername_('LOGIN', username);
  if (rL > 0) {
    const shL = ss_().getSheetByName('LOGIN');
    const hL = shL.getDataRange().getValues()[0].map(String);
    const setL = (col, val) => { const i = hL.indexOf(col); if (i >= 0) shL.getRange(rL, i + 1).setValue(val); };
    setL('NAMA_LENGKAP', p.NAMA || '');
    setL('NIP', p.NIP || '');
    setL('JABATAN', p.JABATAN || '');
    setL('PANGKAT_GOL', p.PANGKAT_GOL || '');
    setL('INSTANSI', p.INSTANSI || '');
    setL('WILAYAH', p.WILAYAH || '');
    if (p.ALAMAT !== undefined) setL('CATATAN', p.ALAMAT);
    if (p.FOTO_URL && p.FOTO_URL !== oldFoto) setL('FOTO_PROFIL', p.FOTO_URL);
  }

  touchProfileToken_(username);

  writeLog_({ username, nama_user: p.NAMA || '', role: '', action:'PROFILE_SAVE', entity:'USER', entity_id: username,
    detail:'Update profil', before, after: p, status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, message:'Profil tersimpan' };
}

function uploadFoto_(b) {
  const username = (b.username || '').trim();
  const token = (b.editToken || '').trim();
  if (!b.dataUrl) throw new Error('dataUrl kosong');
  if (!isValidProfileToken_(username, token)) {
    return { ok:false, error:'Profil read-only. Klik Edit Profil dan masukkan password.' };
  }
  const namaFolder = username || 'UMUM';

  let oldUrl = '';
  const r = findRowByUsername_('USERS', username);
  if (r > 0) {
    const sh = ss_().getSheetByName('USERS');
    const h = sh.getDataRange().getValues()[0].map(String);
    const i = h.indexOf('FOTO_PROFIL');
    if (i >= 0) oldUrl = sh.getRange(r, i + 1).getValue();
  }

  const up = uploadDataUrl_(b.dataUrl, namaFolder, PROFILE_PHOTO_ROOT_FOLDER_ID);
  const url = up.url;
  if (oldUrl && oldUrl !== url) trashFileByUrl_(oldUrl);

  if (r > 0) {
    const sh = ss_().getSheetByName('USERS');
    const h = sh.getDataRange().getValues()[0].map(String);
    const i = h.indexOf('FOTO_PROFIL');
    if (i >= 0) sh.getRange(r, i + 1).setValue(url);
  }
  const rL = findRowByUsername_('LOGIN', username);
  if (rL > 0) {
    const shL = ss_().getSheetByName('LOGIN');
    const hL = shL.getDataRange().getValues()[0].map(String);
    const iL = hL.indexOf('FOTO_PROFIL');
    if (iL >= 0) shL.getRange(rL, iL + 1).setValue(url);
  }

  touchProfileToken_(username);

  writeLog_({ username, nama_user: '', role: '', action:'UPLOAD_FOTO', entity:'USER', entity_id: username,
    detail:'Foto profil diunggah', before: { FOTO_PROFIL: oldUrl }, after: { FOTO_PROFIL: url }, status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, url: url };
}

function getNIPInfo_(b) {
  const nip = (b.nip || '').trim();
  if (!nip) return { ok:true, found:false, hasil:[] };
  const rows = readObjects_('USERS');
  const hasil = [];
  rows.forEach(r => {
    if (String(r.NIP || '').trim() === nip) {
      hasil.push({
        sumber: 'USERS', created_at: r.TGL_DIBUAT || '',
        data: {
          NIP: r.NIP || '', NAMA: r.NAMA_LENGKAP || '', JABATAN: r.JABATAN || '',
          PANGKAT_GOL: r.PANGKAT_GOL || '', INSTANSI: r.INSTANSI || '', ALAMAT: r.CATATAN || ''
        }
      });
    }
  });
  return { ok:true, found: hasil.length > 0, konflik: hasil.length > 1, hasil: hasil };
}

/* ============================================================
   MASTER PEGAWAI & MASTER DINAMIS
   ============================================================ */
function getPegawai_(b) {
  const rows = readObjects_('MASTER_PEGAWAI');
  const users = readObjects_('USERS');
  const userMap = {};
  users.forEach(u => userMap[String(u.USERNAME||'').toLowerCase()] = u);
  const data = rows.map(r => {
    const u = userMap[String(r.USERNAME||'').toLowerCase()] || {};
    return {
      NIP: r.NIP || '',
      USERNAME: r.USERNAME || '',
      NAMA: r.NAMA || u.NAMA_LENGKAP || '',
      JABATAN: r.JABATAN || u.JABATAN || '',
      INSTANSI: r.INSTANSI || u.INSTANSI || '',
      TIPE_INSTANSI: r.TIPE_INSTANSI || '',
      URUTAN_JABATAN: Number(r.URUTAN_JABATAN || 999),
      PANGKAT_GOL: r.PANGKAT_GOL || u.PANGKAT_GOL || '',
      WILAYAH: r.WILAYAH || u.WILAYAH || '',
      STATUS_AKUN: (u.STATUS_AKUN || r.STATUS_AKUN || 'AKTIF').toUpperCase(),
      STATUS_HIRARKI: r.STATUS_HIRARKI || 'AKTIF',
      FOTO_PROFIL: u.FOTO_PROFIL || r.FOTO_PROFIL || '',
      UPDATED_AT: r.UPDATED_AT || ''
    };
  });
  return { ok:true, data };
}

function rebuildMasterPegawai_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isSuperAdmin_(me)) throw new Error('Hanya Super Admin');
  const res = syncMasterPegawai_();
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'REBUILD_MASTER_PEGAWAI', entity:'MASTER_PEGAWAI', detail: res.detail, status:'OK' });
  return { ok:true, message:'Master pegawai di-rebuild', detail: res.detail };
}

function getMasterSources_(b) {
  const ss = ss_();
  const sheets = ss.getSheets();
  const list = [];
  sheets.forEach(sh => {
    const name = sh.getName();
    if (!/^MASTER_/i.test(name)) return;
    const lastCol = Math.max(sh.getLastColumn(), 1);
    const header = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String).filter(Boolean);
    if (!header.length) return;
    const title = name.replace(/^MASTER_/i, '').replace(/_/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
    list.push({ key: name, title: title, columns: header });
  });
  if (!list.find(x => x.key === 'MASTER_PEGAWAI')) {
    list.push({ key: 'MASTER_PEGAWAI', title: 'Pegawai', columns: HEADER_MASTER_PEGAWAI });
  }
  list.sort((a, b) => a.title.localeCompare(b.title));
  return { ok:true, data: list };
}

function getMasterRows_(b) {
  const source = (b.source || '').trim();
  if (!source) return { ok:false, error:'source wajib' };
  if (!/^MASTER_/i.test(source)) return { ok:false, error:'Sumber harus sheet MASTER_*' };
  const sh = ss_().getSheetByName(source);
  if (!sh) return { ok:false, error:'Sheet sumber tidak ditemukan: ' + source };
  const values = sh.getDataRange().getValues();
  if (!values.length) return { ok:true, columns: [], rows: [] };
  const columns = values[0].map(String).filter(Boolean);
  const rows = values.slice(1).map(row => {
    const o = {};
    columns.forEach((c, i) => o[c] = row[i]);
    return o;
  }).filter(o => Object.values(o).some(v => String(v).trim() !== ''));
  return { ok:true, columns, rows };
}

/* ===== JUDUL BAKU (MASTER_JUDUL_FORM) ===== */
function getMasterJudul_(b) {
  const rows = readObjects_('MASTER_JUDUL_FORM')
    .filter(r => String(r.STATUS||'AKTIF').toUpperCase() === 'AKTIF')
    .sort((a,b) => Number(a.URUTAN||0) - Number(b.URUTAN||0));
  return { ok:true, data: rows };
}

function getAllMasterJudul_(b) {
  const rows = readObjects_('MASTER_JUDUL_FORM')
    .sort((a,b) => Number(a.URUTAN||0) - Number(b.URUTAN||0));
  return { ok:true, data: rows };
}

function saveMasterJudul_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const judul = (b.judul || '').trim();
  if (!judul) return { ok:false, error:'Judul wajib' };
  const kategori = (b.kategori_default || '').trim();
  const tahun = (b.tahun_default || '').trim();
  const sh = ensureSheet_('MASTER_JUDUL_FORM', HEADER_JUDUL_FORM).sheet;
  const rows = readObjects_('MASTER_JUDUL_FORM');
  const dup = rows.find(r => String(r.JUDUL||'').toLowerCase() === judul.toLowerCase());
  if (dup) {
    // update kategori/tahun default
    const r = findRowByCol_('MASTER_JUDUL_FORM', 'JUDUL', dup.JUDUL);
    if (r > 0) {
      const h = sh.getDataRange().getValues()[0].map(String);
      const iK = h.indexOf('KATEGORI_DEFAULT');
      const iT = h.indexOf('TAHUN_DEFAULT');
      const iS = h.indexOf('STATUS');
      if (iK >= 0 && kategori !== undefined) sh.getRange(r, iK + 1).setValue(kategori);
      if (iT >= 0 && tahun !== undefined) sh.getRange(r, iT + 1).setValue(tahun);
      if (iS >= 0) sh.getRange(r, iS + 1).setValue('AKTIF');
    }
    return { ok:true, message:'Judul baku diperbarui (sudah ada)', updated:true };
  }
  const maxU = rows.reduce((m,r) => Math.max(m, Number(r.URUTAN||0)), 0);
  sh.appendRow([maxU + 1, judul, kategori, tahun, me.USERNAME, nowStr_(), 'AKTIF']);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'JUDUL_ADD', entity:'MASTER_JUDUL_FORM', entity_id: judul, detail:'Tambah judul baku: ' + judul, status:'OK' });
  return { ok:true, message:'Judul baku ditetapkan' };
}

function updateMasterJudul_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  if (!id) return { ok:false, error:'ID wajib' };
  const r = findRowByCol_('MASTER_JUDUL_FORM', 'JUDUL', id);
  if (r < 0) return { ok:false, error:'Judul baku tidak ditemukan' };
  const sh = ss_().getSheetByName('MASTER_JUDUL_FORM');
  const h = sh.getDataRange().getValues()[0].map(String);
  const set = (col, val) => { const i = h.indexOf(col); if (i >= 0) sh.getRange(r, i + 1).setValue(val); };
  if (b.judul !== undefined) set('JUDUL', b.judul);
  if (b.kategori_default !== undefined) set('KATEGORI_DEFAULT', b.kategori_default);
  if (b.tahun_default !== undefined) set('TAHUN_DEFAULT', b.tahun_default);
  if (b.status !== undefined) set('STATUS', b.status);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'JUDUL_EDIT', entity:'MASTER_JUDUL_FORM', entity_id: id, detail:'Edit judul baku', status:'OK' });
  return { ok:true, message:'Judul baku diperbarui' };
}

function deleteMasterJudul_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  if (!id) return { ok:false, error:'ID wajib' };
  const r = findRowByCol_('MASTER_JUDUL_FORM', 'JUDUL', id);
  if (r < 0) return { ok:false, error:'Judul baku tidak ditemukan' };
  const sh = ss_().getSheetByName('MASTER_JUDUL_FORM');
  const h = sh.getDataRange().getValues()[0].map(String);
  const iS = h.indexOf('STATUS');
  if (iS >= 0) sh.getRange(r, iS + 1).setValue('NONAKTIF');
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'JUDUL_DELETE', entity:'MASTER_JUDUL_FORM', entity_id: id, detail:'Nonaktifkan judul baku', status:'OK' });
  return { ok:true, message:'Judul baku dinonaktifkan' };
}

/* ===== MENU UTAMA (ICON) ===== */
function getMenuUtama_(b) {
  const rows = readObjects_('MENU_UTAMA');
  rows.sort((a,b) => Number(a.URUTAN||0) - Number(b.URUTAN||0));
  return { ok:true, data: rows };
}

function saveMenuUtama_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const key = (b.key || '').trim();
  if (!key) return { ok:false, error:'key wajib' };
  const allowed = SEED_MENU_UTAMA.map(x => x[0]);
  if (!allowed.includes(key)) return { ok:false, error:'Key menu tidak dikenal' };
  const iconUrl = (b.icon_url || '').trim();
  const sh = ensureSheet_('MENU_UTAMA', HEADER_MENU_UTAMA).sheet;
  const r = findRowByCol_('MENU_UTAMA', 'KEY', key);
  if (r < 0) {
    const rows = readObjects_('MENU_UTAMA');
    const maxU = rows.reduce((m,r) => Math.max(m, Number(r.URUTAN||0)), 0);
    sh.appendRow([key, iconUrl, maxU + 1]);
  } else {
    const h = sh.getDataRange().getValues()[0].map(String);
    const iI = h.indexOf('ICON_URL');
    if (iI >= 0) sh.getRange(r, iI + 1).setValue(iconUrl);
  }
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'MENU_UTAMA_EDIT', entity:'MENU_UTAMA', entity_id: key, detail:'Ubah icon menu utama: ' + key, status:'OK' });
  return { ok:true, message:'Icon menu utama diperbarui' };
}

/* ============================================================
   MENU & APLIKASI (filter hak akses)
   ============================================================ */
function filterAccess_(rows, user) {
  if (isSuperAdmin_(user)) return rows;
  return rows.filter(m => {
    const hak = String(m.HAK_AKSES || 'Semua').trim();
    if (hak !== 'Semua' && roleLevel_(user.HAK_AKSES) < roleLevel_(hak)) return false;
    const targetInst = String(m.TARGET_INSTANSI || '').trim();
    if (targetInst && targetInst !== 'Semua Instansi' && targetInst !== 'Semua Kelurahan') {
      if (String(user.INSTANSI || '').toLowerCase() !== targetInst.toLowerCase()) return false;
    }
    const targetJab = String(m.TARGET_JABATAN || '').trim();
    if (targetJab) {
      const list = targetJab.split(',').map(s => s.trim().toLowerCase());
      if (!list.includes(String(user.JABATAN || '').toLowerCase())) return false;
    }
    const targetUser = String(m.TARGET_USERNAME || '').trim();
    if (targetUser) {
      const list = targetUser.split(',').map(s => s.trim().toLowerCase());
      if (!list.includes(String(user.USERNAME || '').toLowerCase())) return false;
    }
    return true;
  });
}

function guardMenuWrite_(me, payload) {
  if (!isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  if (String(payload.HAK_AKSES || payload.hak_akses || '').trim() === ROLE_SUPER && !isSuperAdmin_(me)) {
    throw new Error('Hanya Super Admin yang bisa set HAK_AKSES Super Admin');
  }
  if (String(payload.TARGET_USERNAME || payload.target_username || '').trim() && !isSuperAdmin_(me)) {
    throw new Error('Hanya Super Admin yang bisa set TARGET_USERNAME');
  }
}

function getMenu_(b) {
  const me = getUserInfo_((b.username || '').trim());
  let rows = readObjects_('MENU');
  rows.sort((a, b) => Number(a.URUTAN || 0) - Number(b.URUTAN || 0));
  if (me) rows = filterAccess_(rows, me);
  return { ok:true, data: rows };
}

function addMenu_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  guardMenuWrite_(me, b);
  const sh = ensureSheet_('MENU', HEADER_MENU).sheet;
  const rows = readObjects_('MENU');
  const maxU = rows.reduce((m, r) => Math.max(m, Number(r.URUTAN || 0)), 0);
  const id = 'M' + Date.now();
  const row = [
    id, b.nama_menu || '', b.link_menu || '', b.icon_url || '', maxU + 1,
    b.hak_akses || 'Semua', b.target_instansi || 'Semua Instansi',
    b.target_jabatan || '', b.target_username || ''
  ];
  sh.appendRow(row);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'MENU_ADD', entity:'MENU', entity_id: id, detail: b.nama_menu || '', after: row, status:'OK' });
  return { ok:true, message:'Menu ditambahkan', id };
}

function updateMenu_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  guardMenuWrite_(me, b);
  const r = findRowByCol_('MENU', 'ID', b.id);
  if (r < 0) throw new Error('Menu tidak ditemukan');
  const sh = ss_().getSheetByName('MENU');
  const old = sh.getRange(r, 1, 1, HEADER_MENU.length).getValues()[0];
  const oldIcon = old[3] || '';
  const newIcon = b.icon_url !== undefined ? b.icon_url : oldIcon;
  const row = [
    old[0], b.nama_menu || old[1], b.link_menu || old[2], newIcon, old[4],
    b.hak_akses !== undefined ? b.hak_akses : old[5],
    b.target_instansi !== undefined ? b.target_instansi : old[6],
    b.target_jabatan !== undefined ? b.target_jabatan : old[7],
    b.target_username !== undefined ? b.target_username : old[8]
  ];
  sh.getRange(r, 1, 1, HEADER_MENU.length).setValues([row]);
  if (oldIcon && oldIcon !== newIcon) trashFileByUrl_(oldIcon);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'MENU_EDIT', entity:'MENU', entity_id: b.id, detail: b.nama_menu || '',
    before: old, after: row, status:'OK' });
  return { ok:true, message:'Menu diperbarui' };
}

function deleteMenu_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  if (!isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  const r = findRowByCol_('MENU', 'ID', b.id);
  if (r < 0) throw new Error('Menu tidak ditemukan');
  const sh = ss_().getSheetByName('MENU');
  const row = sh.getRange(r, 1, 1, HEADER_MENU.length).getValues()[0];
  if (String(row[5] || '').trim() === ROLE_SUPER && !isSuperAdmin_(me)) {
    throw new Error('Hanya Super Admin yang bisa menghapus menu target Super Admin');
  }
  const iconUrl = row[3] || '';
  sh.deleteRow(r);
  trashFileByUrl_(iconUrl);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'MENU_DELETE', entity:'MENU', entity_id: b.id, detail: row[1] || '',
    before: row, status:'OK' });
  return { ok:true, message:'Menu dihapus' };
}

function moveMenu_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  const sh = ss_().getSheetByName('MENU');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const iU = header.indexOf('URUTAN');
  const iId = header.indexOf('ID');
  const data = values.slice(1).map((row, idx) => ({ row, idx: idx + 2 }));
  data.sort((a, b) => Number(a.row[iU] || 0) - Number(b.row[iU] || 0));
  data.forEach((d, i) => sh.getRange(d.idx, iU + 1).setValue(i + 1));
  const pos = data.findIndex(d => String(d.row[iId]) === String(b.id));
  if (pos < 0) throw new Error('ID tidak ditemukan');
  let target = pos;
  if (b.dir === 'up') target = pos - 1;
  else if (b.dir === 'down') target = pos + 1;
  if (target < 0 || target >= data.length) return { ok:true, message:'Tidak bisa dipindah' };
  const uA = pos + 1, uB = target + 1;
  sh.getRange(data[pos].idx, iU + 1).setValue(uB);
  sh.getRange(data[target].idx, iU + 1).setValue(uA);
  return { ok:true, message:'Urutan diubah' };
}

function getAplikasi_(b) {
  const me = getUserInfo_((b.username || '').trim());
  let rows = readObjects_('APLIKASI');
  rows.sort((a, b) => Number(a.URUTAN || 0) - Number(b.URUTAN || 0));
  if (me) rows = filterAccess_(rows, me);
  return { ok:true, data: rows };
}

function addAplikasi_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  guardMenuWrite_(me, b);
  const sh = ensureSheet_('APLIKASI', HEADER_APLIKASI).sheet;
  const rows = readObjects_('APLIKASI');
  const maxU = rows.reduce((m, r) => Math.max(m, Number(r.URUTAN || 0)), 0);
  const id = 'A' + Date.now();
  const row = [
    id, b.nama_aplikasi || '', b.link_aplikasi || '', b.icon_url || '', maxU + 1,
    b.hak_akses || 'Semua', b.target_instansi || 'Semua Instansi',
    b.target_jabatan || '', b.target_username || ''
  ];
  sh.appendRow(row);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'APP_ADD', entity:'APLIKASI', entity_id: id, detail: b.nama_aplikasi || '', after: row, status:'OK' });
  return { ok:true, message:'Aplikasi ditambahkan', id };
}

function updateAplikasi_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  guardMenuWrite_(me, b);
  const r = findRowByCol_('APLIKASI', 'ID', b.id);
  if (r < 0) throw new Error('Aplikasi tidak ditemukan');
  const sh = ss_().getSheetByName('APLIKASI');
  const old = sh.getRange(r, 1, 1, HEADER_APLIKASI.length).getValues()[0];
  const oldIcon = old[3] || '';
  const newIcon = b.icon_url !== undefined ? b.icon_url : oldIcon;
  const row = [
    old[0], b.nama_aplikasi || old[1], b.link_aplikasi || old[2], newIcon, old[4],
    b.hak_akses !== undefined ? b.hak_akses : old[5],
    b.target_instansi !== undefined ? b.target_instansi : old[6],
    b.target_jabatan !== undefined ? b.target_jabatan : old[7],
    b.target_username !== undefined ? b.target_username : old[8]
  ];
  sh.getRange(r, 1, 1, HEADER_APLIKASI.length).setValues([row]);
  if (oldIcon && oldIcon !== newIcon) trashFileByUrl_(oldIcon);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'APP_EDIT', entity:'APLIKASI', entity_id: b.id, detail: b.nama_aplikasi || '',
    before: old, after: row, status:'OK' });
  return { ok:true, message:'Aplikasi diperbarui' };
}

function deleteAplikasi_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me) throw new Error('Session tidak valid');
  if (!isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  const r = findRowByCol_('APLIKASI', 'ID', b.id);
  if (r < 0) throw new Error('Aplikasi tidak ditemukan');
  const sh = ss_().getSheetByName('APLIKASI');
  const row = sh.getRange(r, 1, 1, HEADER_APLIKASI.length).getValues()[0];
  if (String(row[5] || '').trim() === ROLE_SUPER && !isSuperAdmin_(me)) {
    throw new Error('Hanya Super Admin yang bisa menghapus aplikasi target Super Admin');
  }
  const iconUrl = row[3] || '';
  sh.deleteRow(r);
  trashFileByUrl_(iconUrl);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'APP_DELETE', entity:'APLIKASI', entity_id: b.id, detail: row[1] || '',
    before: row, status:'OK' });
  return { ok:true, message:'Aplikasi dihapus' };
}

function moveAplikasi_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  const sh = ss_().getSheetByName('APLIKASI');
  const values = sh.getDataRange().getValues();
  const header = values[0].map(String);
  const iU = header.indexOf('URUTAN');
  const iId = header.indexOf('ID');
  const data = values.slice(1).map((row, idx) => ({ row, idx: idx + 2 }));
  data.sort((a, b) => Number(a.row[iU] || 0) - Number(b.row[iU] || 0));
  data.forEach((d, i) => sh.getRange(d.idx, iU + 1).setValue(i + 1));
  const pos = data.findIndex(d => String(d.row[iId]) === String(b.id));
  if (pos < 0) throw new Error('ID tidak ditemukan');
  let target = pos;
  if (b.dir === 'up') target = pos - 1;
  else if (b.dir === 'down') target = pos + 1;
  if (target < 0 || target >= data.length) return { ok:true, message:'Tidak bisa dipindah' };
  const uA = pos + 1, uB = target + 1;
  sh.getRange(data[pos].idx, iU + 1).setValue(uB);
  sh.getRange(data[target].idx, iU + 1).setValue(uA);
  return { ok:true, message:'Urutan diubah' };
}

/* ============================================================
   BRAND / SETTINGS
   ============================================================ */
function getBrand_() {
  const sh = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet;
  const values = sh.getDataRange().getValues();
  let iconUrl = '';
  let videoUrl = '';
  let themeCss = 'shared.css';
  let themeJs = '';
  let themeId = '';
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0] || '').trim();
    const value = String(values[i][1] || '').trim();
    if (key === 'BRAND_ICON') iconUrl = value;
    else if (key === 'WALPAPER_VIDEO_LOGIN') videoUrl = value;
    else if (key === 'ACTIVE_THEME_CSS') themeCss = value || 'shared.css';
    else if (key === 'ACTIVE_THEME_JS') themeJs = value;
    else if (key === 'ACTIVE_THEME_ID') themeId = value;
  }

  const linkSheet = ensureSheet_('LOGIN_LINKS', HEADER_LOGIN_LINKS).sheet;
  const linkValues = linkSheet.getDataRange().getValues();
  const links = { PROFILE_URL:'', PRESTASI_URL:'', GALERI_URL:'' };
  for (let i = 1; i < linkValues.length; i++) {
    const key = String(linkValues[i][0] || '').trim();
    const value = String(linkValues[i][1] || '').trim();
    if (key === 'PROFILE') links.PROFILE_URL = value;
    else if (key === 'PRESTASI') links.PRESTASI_URL = value;
    else if (key === 'GALERI') links.GALERI_URL = value;
  }

  return {
    ok: true,
    data: Object.assign({
      ICON_URL: iconUrl,
      VIDEO_URL: videoUrl,
      THEME_CSS: themeCss,
      THEME_JS: themeJs,
      THEME_ID: themeId
    }, links)
  };
}

function saveBrand_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  const sh = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet;
  const values = sh.getDataRange().getValues();
  const url = b.icon_url || '';
  let found = false, oldUrl = '';
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0]) === 'BRAND_ICON') {
      oldUrl = values[i][1];
      sh.getRange(i + 1, 2).setValue(url);
      found = true; break;
    }
  }
  if (!found) sh.appendRow(['BRAND_ICON', url]);
  if (oldUrl && oldUrl !== url) trashFileByUrl_(oldUrl);
  writeLog_({ username: me.USERNAME, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'BRAND_SAVE', entity:'SETTINGS', entity_id:'BRAND_ICON', detail: url,
    before: { ICON_URL: oldUrl }, after: { ICON_URL: url }, status:'OK' });
  return { ok:true, message:'Brand disimpan' };
}

function ensureLoginLink_(key, defaultValue) {
  const sh = ensureSheet_('LOGIN_LINKS', HEADER_LOGIN_LINKS).sheet;
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][0] || '').trim() === key) return values[i][1] || '';
  }
  sh.appendRow([key, defaultValue || '']);
  return defaultValue || '';
}

function saveLoginSettings_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');

  const validUrl = (value, label) => {
    const url = String(value || '').trim();
    if (url && !/^https?:\/\//i.test(url)) {
      throw new Error(label + ' harus menggunakan URL http:// atau https://');
    }
    return url;
  };

  const videoUrl = validUrl(b.video_url, 'URL video');
  const profileUrl = validUrl(b.profile_url, 'URL Profile');
  const prestasiUrl = validUrl(b.prestasi_url, 'URL Prestasi');
  const galeriUrl = validUrl(b.galeri_url, 'URL Galeri');
  const hasThemeCss = Object.prototype.hasOwnProperty.call(b, 'theme_css');
  const themeCss = hasThemeCss ? String(b.theme_css || '').trim() : '';
  if (hasThemeCss && themeCss &&
      !/^tema\/[a-z0-9 _-]+\/[a-z0-9_-]+\.css$/i.test(themeCss) &&
      !/^tema\/[a-z0-9_-]+\.css$/i.test(themeCss) &&
      !/^[a-z0-9_-]+\.css$/i.test(themeCss)) {
    throw new Error('File CSS tema tidak valid. Gunakan file dalam folder tema.');
  }

  const settings = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet;
  const settingValues = settings.getDataRange().getValues();
  let oldVideoUrl = '';
  let videoFound = false;
  for (let i = 1; i < settingValues.length; i++) {
    if (String(settingValues[i][0] || '').trim() === 'WALPAPER_VIDEO_LOGIN') {
      oldVideoUrl = String(settingValues[i][1] || '');
      settings.getRange(i + 1, 2).setValue(videoUrl);
      videoFound = true;
      break;
    }
  }
  if (!videoFound) settings.appendRow(['WALPAPER_VIDEO_LOGIN', videoUrl]);
  if (hasThemeCss && themeCss) {
    let themeFound = false;
    for (let i = 1; i < settingValues.length; i++) {
      if (String(settingValues[i][0] || '').trim() === 'ACTIVE_THEME_CSS') {
        settings.getRange(i + 1, 2).setValue(themeCss);
        themeFound = true;
        break;
      }
    }
    if (!themeFound) settings.appendRow(['ACTIVE_THEME_CSS', themeCss]);
  }

  const linkSheet = ensureSheet_('LOGIN_LINKS', HEADER_LOGIN_LINKS).sheet;
  const linkValues = linkSheet.getDataRange().getValues();
  const linkMap = {
    PROFILE: profileUrl,
    PRESTASI: prestasiUrl,
    GALERI: galeriUrl
  };
  Object.keys(linkMap).forEach(key => {
    let found = false;
    for (let i = 1; i < linkValues.length; i++) {
      if (String(linkValues[i][0] || '').trim() === key) {
        linkSheet.getRange(i + 1, 2).setValue(linkMap[key]);
        found = true;
        break;
      }
    }
    if (!found) linkSheet.appendRow([key, linkMap[key]]);
  });

  writeLog_({
    username: me.USERNAME,
    nama_user: me.NAMA_LENGKAP || '',
    role: me.HAK_AKSES || '',
    action: 'LOGIN_SETTINGS_SAVE',
    entity: 'LOGIN_LINKS',
    entity_id: 'PROFILE,PRESTASI,GALERI',
    detail: 'Pengaturan tautan login dan video diperbarui',
    before: { VIDEO_URL: oldVideoUrl },
    after: { VIDEO_URL: videoUrl, PROFILE_URL: profileUrl, PRESTASI_URL: prestasiUrl, GALERI_URL: galeriUrl, THEME_CSS: themeCss },
    status: 'OK'
  });

  return { ok: true, message: 'Pengaturan halaman login berhasil disimpan' };
}

function uploadIcon_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin');
  if (!b.dataUrl) throw new Error('dataUrl kosong');
  const up = uploadDataUrl_(b.dataUrl, b.nama_folder || 'ICON APLIKASI SENAPELAN');
  return { ok:true, url: up.url };
}

/* ============================================================
   FORMS
   ============================================================ */
function mapForm_(f, fields, submissions, allUsers) {
  let subSummary = { total:0, belum:0, menunggu_v1:0, menunggu_v2:0, menunggu_v3:0, terverifikasi:0, revisi:0 };
  if (submissions) {
    const subs = submissions.filter(s => String(s.FORM_ID) === String(f.ID));
    subSummary.total = subs.length;
    subs.forEach(s => {
      const st = String(s.STATUS || '').toUpperCase();
      if (st === 'REVISI') subSummary.revisi++;
      else if (st === 'TERVERIFIKASI' || st === 'SELESAI') subSummary.terverifikasi++;
      else if (st === 'MENUNGGU_VERIFIKASI') {
        if (s.STATUS_V1 !== 'APPROVED') subSummary.menunggu_v1++;
        else if (s.VERIFIKATOR_2 && s.STATUS_V2 !== 'APPROVED') subSummary.menunggu_v2++;
        else if (s.VERIFIKATOR_3 && s.STATUS_V3 !== 'APPROVED') subSummary.menunggu_v3++;
      }
    });
  }
  let pjInfo = { nama: f.PEGAWAI_PENANGGUNG_JAWAB || '', jabatan: '', instansi: '' };
  if (allUsers && pjInfo.nama) {
    const u = allUsers.find(x => String(x.NAMA || x.NAMA_LENGKAP || '').trim() === pjInfo.nama);
    if (u) { pjInfo.jabatan = u.JABATAN || ''; pjInfo.instansi = u.INSTANSI || ''; }
  }
  const kategori = String(f.KATEGORI || '').trim();
  const kategoriMaster = kategori ? (readObjects_('MASTER_KATEGORI').find(k => String(k.NAMA_KATEGORI||'') === kategori) || {}) : {};
  const kategoriIcon = kategoriMaster.ICON || '';

  const mappedFields = (fields || []).sort((a, b) => Number(a.URUTAN || 0) - Number(b.URUTAN || 0)).map(x => {
    let opsiArr = [];
    if (String(x.TIPE||'') === 'dropdown') {
      try { opsiArr = x.OPSI_DROPDOWN ? JSON.parse(x.OPSI_DROPDOWN) : []; } catch(_) { opsiArr = []; }
    } else if (String(x.TIPE||'') === 'pilihan') {
      opsiArr = String(x.OPSI||'').split(',').map(s=>s.trim()).filter(Boolean);
    }
    return {
      URUTAN: Number(x.URUTAN || 0), LABEL: x.LABEL, TIPE: x.TIPE,
      WAJIB: String(x.WAJIB).toUpperCase() === 'YA',
      OPSI: String(x.OPSI||''),
      OPSI_ARRAY: opsiArr,
      UPLOAD_TIPE: x.UPLOAD_TIPE || 'foto',
      UPLOAD_MAX_FILE: Number(x.UPLOAD_MAX_FILE || 10),
      PETA_CFG: x.PETA_CFG ? JSON.parse(x.PETA_CFG) : { alamat_wajib:true, kejadian_wajib:false, kasus_wajib:false },
      DROPDOWN_MODE: x.DROPDOWN_MODE || '',
      DROPDOWN_SOURCE: x.DROPDOWN_SOURCE || '',
      DROPDOWN_VALUE_FIELD: x.DROPDOWN_VALUE_FIELD || '',
      DROPDOWN_LABEL_FIELD: x.DROPDOWN_LABEL_FIELD || '',
      POIN_FIELD: Number(x.POIN_FIELD || 0)
    };
  });

  const tahunForm = String(f.TAHUN || '').trim();
  const poinDasar = (f.POIN_DASAR !== '' && f.POIN_DASAR !== undefined && f.POIN_DASAR !== null)
    ? Number(f.POIN_DASAR) : 1;
  const maxPoin = poinDasar + mappedFields.reduce((s, x) => {
    if (x.POIN_FIELD > 0) return s + x.POIN_FIELD;
    if (x.TIPE === 'upload') return s + 1;
    return s;
  }, 0);

  const utList = String(f.USER_TARGET || '').split(',').map(s=>s.trim()).filter(Boolean);

  return {
    ID: f.ID, JUDUL: f.JUDUL, DESKRIPSI: f.DESKRIPSI,
    THUMBNAIL_URL: f.THUMBNAIL_URL, STATUS: f.STATUS,
    INSTANSI_TARGET: f.INSTANSI_TARGET,
    BUTUH_VERIFIKASI: String(f.BUTUH_VERIFIKASI).toUpperCase() === 'YA',
    PEGAWAI_PENANGGUNG_JAWAB: f.PEGAWAI_PENANGGUNG_JAWAB,
    PJ_INFO: pjInfo,
    VERIFIKATOR_1: f.VERIFIKATOR_1, VERIFIKATOR_2: f.VERIFIKATOR_2, VERIFIKATOR_3: f.VERIFIKATOR_3,
    SUBMISSION_SUMMARY: subSummary,
    CREATED_AT: f.CREATED_AT, CREATED_BY: f.CREATED_BY, UPDATED_AT: f.UPDATED_AT,
    SLUG: f.SLUG || '',
    LINK_AKTIF: String(f.LINK_AKTIF||'YA').toUpperCase() === 'YA',
    LINK_EXPIRED: f.LINK_EXPIRED || '',
    TAHUN: tahunForm,
    KATEGORI: kategori,
    KATEGORI_ICON: kategoriIcon,
    POIN_DASAR: poinDasar,
    POIN_MAKS: maxPoin,
    USER_TARGET: f.USER_TARGET || '',
    USER_TARGET_LIST: utList,
    FIELDS: mappedFields
  };
}

function canInputForm_(user, form) {
  if (!user) return false;
  if (isSuperAdmin_(user)) return true;
  const username = String(user.USERNAME || '').trim().toLowerCase();
  const createdBy = String(form.CREATED_BY || '').trim().toLowerCase();
  if (isAdmin_(user) && createdBy && username === createdBy) return true;

  const ut = String(form.USER_TARGET || '').trim();
  if (ut) {
    const list = ut.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    if (list.length && !list.includes(username)) return false;
    return true;
  }

  const target = String(form.INSTANSI_TARGET || '').trim();
  if (!target) return false;
  if (target === 'Semua Instansi' || target === 'Semua Kelurahan') return true;
  const myInst = String(user.INSTANSI || '').trim().toLowerCase();
  return myInst && myInst === target.toLowerCase();
}

function formList_(b) {
  const username = (b.username || '').trim();
  const onlyPublished = !!b.onlyPublished;
  const instansi = (b.instansi || '').trim();
  const filterTahun = (b.tahun || '').trim();
  const filterKategori = (b.kategori || '').trim();
  const forms = readObjects_('FORMS');
  const fields = readObjects_('FORM_FIELDS');
  const submissions = readObjects_('SUBMISSIONS');
  const allUsers = readObjects_('MASTER_PEGAWAI');
  const me = username ? getUserInfo_(username) : null;
  const isAdmin = me && isAdmin_(me);

  const list = forms.filter(f => {
    if (onlyPublished && String(f.STATUS || '').toUpperCase() !== 'PUBLISHED') return false;
    if (filterTahun && String(f.TAHUN || '').trim() !== filterTahun) return false;
    if (filterKategori && String(f.KATEGORI || '').trim() !== filterKategori) return false;
    if (instansi && !isAdmin) {
      if (f.INSTANSI_TARGET !== instansi && f.INSTANSI_TARGET !== 'Semua Instansi' && f.INSTANSI_TARGET !== 'Semua Kelurahan') return false;
    }
    return true;
  }).map(f => {
    const m = mapForm_(f, fields.filter(x => String(x.FORM_ID) === String(f.ID)), submissions, allUsers);
    if (isAdmin) {
      m.IS_CREATOR = String(me.USERNAME || '').trim() === String(f.CREATED_BY || '').trim();
      m.CAN_INPUT = canInputForm_(me, f);
    } else {
      m.IS_CREATOR = false;
      m.CAN_INPUT = canInputForm_(me, f);
    }
    return m;
  });

  if (username) writeLog_({ username, nama_user: '', role: '', action:'FORM_LIST', entity:'FORM', detail:'total=' + list.length, status:'OK' });
  return { ok:true, data: list };
}

function formGet_(b) {
  const id = (b.id || '').trim();
  if (!id) return { ok:false, error:'id wajib' };
  const form = readObjects_('FORMS').find(f => String(f.ID) === String(id));
  if (!form) return { ok:false, error:'Form tidak ditemukan' };
  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === String(id));
  const allUsers = b.skipUsers ? [] : readObjects_('MASTER_PEGAWAI');
  return { ok:true, data: mapForm_(form, fields, null, allUsers) };
}

function formCreate_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const p = b.payload || {};
  if (!p.JUDUL) return { ok:false, error:'Judul wajib' };
  const fields = Array.isArray(p.FIELDS) ? p.FIELDS : [];
  if (!fields.length) return { ok:false, error:'Minimal 1 field' };
  const id = 'F' + Date.now();
  const now = nowStr_();
  const tahun = String(p.TAHUN || new Date().getFullYear()).trim();
  const kategori = String(p.KATEGORI || '').trim();
  const poinDasar = (p.POIN_DASAR !== undefined && p.POIN_DASAR !== null && p.POIN_DASAR !== '')
    ? Number(p.POIN_DASAR) : 1;
  const userTarget = Array.isArray(p.USER_TARGET_LIST)
    ? p.USER_TARGET_LIST.join(', ')
    : String(p.USER_TARGET || '').trim();

  ensureSheet_('FORMS', HEADER_FORMS).sheet.appendRow([
    id, p.JUDUL, p.DESKRIPSI || '', p.THUMBNAIL_URL || '', 'DRAFT',
    p.INSTANSI_TARGET || '', p.BUTUH_VERIFIKASI ? 'YA' : 'TIDAK',
    p.PEGAWAI_PENANGGUNG_JAWAB || '',
    p.VERIFIKATOR_1 || '', p.VERIFIKATOR_2 || '', p.VERIFIKATOR_3 || '',
    now, username, now,
    '', '', '',
    tahun, kategori, poinDasar,
    userTarget
  ]);
  const shF = ensureSheet_('FORM_FIELDS', HEADER_FIELDS).sheet;
  fields.forEach((f, i) => {
    shF.appendRow([
      id, i + 1, f.LABEL || '', f.TIPE || 'teks',
      f.WAJIB ? 'YA' : 'TIDAK', f.OPSI || '',
      f.UPLOAD_TIPE || '', Number(f.UPLOAD_MAX_FILE || 10),
      f.TIPE === 'peta' ? JSON.stringify(f.PETA_CFG || {}) : '',
      f.TIPE === 'dropdown' ? (f.DROPDOWN_MODE || 'manual') : '',
      f.TIPE === 'dropdown' ? (f.DROPDOWN_SOURCE || '') : '',
      f.TIPE === 'dropdown' ? (f.DROPDOWN_VALUE_FIELD || '') : '',
      f.TIPE === 'dropdown' ? (f.DROPDOWN_LABEL_FIELD || '') : '',
      f.TIPE === 'dropdown' ? JSON.stringify(f.OPSI_DROPDOWN || f.OPSI_ARRAY || []) : '',
      Number(f.POIN_FIELD || 0)
    ]);
  });
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'FORM_CREATE', entity:'FORM', entity_id: id, form_id: id, form_judul: p.JUDUL,
    detail:'Draft dibuat', status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, id, message:'Form dibuat' };
}

function formUpdate_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  const p = b.payload || {};
  const r = findRowByCol_('FORMS', 'ID', id);
  if (r < 0) return { ok:false, error:'Form tidak ditemukan' };
  const sh = ss_().getSheetByName('FORMS');
  const values = sh.getRange(r, 1, 1, HEADER_FORMS.length).getValues()[0];
  const createdBy = values[HEADER_FORMS.indexOf('CREATED_BY')];
  if (!isSuperAdmin_(me) && String(createdBy || '').trim() !== username) {
    return { ok:false, error:'Hanya pembuat form yang boleh mengedit' };
  }
  const before = values.slice();
  values[1] = p.JUDUL || values[1];
  values[2] = p.DESKRIPSI !== undefined ? p.DESKRIPSI : values[2];
  values[3] = p.THUMBNAIL_URL !== undefined ? p.THUMBNAIL_URL : values[3];
  values[5] = p.INSTANSI_TARGET !== undefined ? p.INSTANSI_TARGET : values[5];
  values[6] = p.BUTUH_VERIFIKASI !== undefined ? (p.BUTUH_VERIFIKASI ? 'YA' : 'TIDAK') : values[6];
  values[7] = p.PEGAWAI_PENANGGUNG_JAWAB !== undefined ? p.PEGAWAI_PENANGGUNG_JAWAB : values[7];
  values[8] = p.VERIFIKATOR_1 !== undefined ? p.VERIFIKATOR_1 : values[8];
  values[9] = p.VERIFIKATOR_2 !== undefined ? p.VERIFIKATOR_2 : values[9];
  values[10] = p.VERIFIKATOR_3 !== undefined ? p.VERIFIKATOR_3 : values[10];
  values[13] = nowStr_();
  const iTahun = HEADER_FORMS.indexOf('TAHUN');
  const iKat = HEADER_FORMS.indexOf('KATEGORI');
  const iPd = HEADER_FORMS.indexOf('POIN_DASAR');
  const iUT = HEADER_FORMS.indexOf('USER_TARGET');
  if (iTahun >= 0 && p.TAHUN !== undefined) values[iTahun] = p.TAHUN;
  if (iKat >= 0 && p.KATEGORI !== undefined) values[iKat] = p.KATEGORI;
  if (iPd >= 0 && p.POIN_DASAR !== undefined) values[iPd] = p.POIN_DASAR;
  if (iUT >= 0) {
    if (Array.isArray(p.USER_TARGET_LIST)) values[iUT] = p.USER_TARGET_LIST.join(', ');
    else if (p.USER_TARGET !== undefined) values[iUT] = p.USER_TARGET;
  }
  sh.getRange(r, 1, 1, values.length).setValues([values]);

  if (Array.isArray(p.FIELDS)) {
    const shF = ss_().getSheetByName('FORM_FIELDS');
    const all = readObjects_('FORM_FIELDS');
    const rowsToDel = [];
    all.forEach((x, idx) => { if (String(x.FORM_ID) === id) rowsToDel.push(idx + 2); });
    rowsToDel.sort((a, b) => b - a).forEach(rr => shF.deleteRow(rr));
    p.FIELDS.forEach((f, i) => {
      shF.appendRow([
        id, i + 1, f.LABEL || '', f.TIPE || 'teks',
        f.WAJIB ? 'YA' : 'TIDAK', f.OPSI || '',
        f.UPLOAD_TIPE || '', Number(f.UPLOAD_MAX_FILE || 10),
        f.TIPE === 'peta' ? JSON.stringify(f.PETA_CFG || {}) : '',
        f.TIPE === 'dropdown' ? (f.DROPDOWN_MODE || 'manual') : '',
        f.TIPE === 'dropdown' ? (f.DROPDOWN_SOURCE || '') : '',
        f.TIPE === 'dropdown' ? (f.DROPDOWN_VALUE_FIELD || '') : '',
        f.TIPE === 'dropdown' ? (f.DROPDOWN_LABEL_FIELD || '') : '',
        f.TIPE === 'dropdown' ? JSON.stringify(f.OPSI_DROPDOWN || f.OPSI_ARRAY || []) : '',
        Number(f.POIN_FIELD || 0)
      ]);
    });
  }
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'FORM_UPDATE', entity:'FORM', entity_id: id, form_id: id, form_judul: p.JUDUL || '',
    detail:'Update', before, after: values, status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, message:'Form diperbarui' };
}

function formPublish_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  const r = findRowByCol_('FORMS', 'ID', id);
  if (r < 0) return { ok:false, error:'Form tidak ditemukan' };
  const sh = ss_().getSheetByName('FORMS');
  const values = sh.getRange(r, 1, 1, HEADER_FORMS.length).getValues()[0];
  const createdBy = values[HEADER_FORMS.indexOf('CREATED_BY')];
  if (!isSuperAdmin_(me) && String(createdBy || '').trim() !== username) {
    return { ok:false, error:'Hanya pembuat form yang boleh publish' };
  }
  const kategori = String(values[HEADER_FORMS.indexOf('KATEGORI')] || '').trim();
  if (!kategori) return { ok:false, error:'Kategori belum dipilih. Edit form untuk memilih kategori sebelum publish.' };
  const judul = values[1];
  const iSlug = HEADER_FORMS.indexOf('SLUG');
  const iAktif = HEADER_FORMS.indexOf('LINK_AKTIF');
  sh.getRange(r, HEADER_FORMS.indexOf('STATUS') + 1).setValue('PUBLISHED');
  sh.getRange(r, HEADER_FORMS.indexOf('UPDATED_AT') + 1).setValue(nowStr_());
  if (iSlug >= 0) {
    const curSlug = sh.getRange(r, iSlug + 1).getValue();
    if (!curSlug) sh.getRange(r, iSlug + 1).setValue(generateUniqueSlug_(judul, id));
  }
  if (iAktif >= 0) sh.getRange(r, iAktif + 1).setValue('YA');
  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === id);
  ensureFormSheet_(judul, fields);
  getOrCreateSubFolder_(sanitizePath_(judul));
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'FORM_PUBLISH', entity:'FORM', entity_id: id, form_id: id, form_judul: judul,
    detail:'Publish', status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, message:'Form dipublish' };
}

function formUploadThumb_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  if (!b.dataUrl) return { ok:false, error:'dataUrl kosong' };
  const up = uploadDataUrl_(b.dataUrl, '_THUMBNAIL_FORM');
  return { ok:true, url: up.url };
}

function formDelete_(b) {
  const username = (b.username || '').trim();
  const password = (b.password || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  if (!password) return { ok:false, error:'Password wajib' };
  const verify = verifyPassword_({ username, password });
  if (!verify.valid) return { ok:false, error:'Password salah' };
  const id = (b.id || '').trim();
  const r = findRowByCol_('FORMS', 'ID', id);
  if (r < 0) return { ok:false, error:'Form tidak ditemukan' };
  const sh = ss_().getSheetByName('FORMS');
  const values = sh.getRange(r, 1, 1, HEADER_FORMS.length).getValues()[0];
  const createdBy = values[HEADER_FORMS.indexOf('CREATED_BY')];
  if (!isSuperAdmin_(me) && String(createdBy || '').trim() !== username) {
    return { ok:false, error:'Hanya pembuat form yang boleh menghapus' };
  }
  const judul = values[1];
  const sheetName = 'FORM_' + sanitizeSheetName_(judul);
  const sheet = ss_().getSheetByName(sheetName);
  if (sheet) { try { ss_().deleteSheet(sheet); } catch(_) {} }
  try {
    const parent = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const it = parent.getFoldersByName(sanitizePath_(judul));
    while (it.hasNext()) { try { it.next().setTrashed(true); } catch(_) {} }
  } catch(_) {}
  sh.deleteRow(r);
  ['FORM_FIELDS','SUBMISSIONS'].forEach(sheetName2 => {
    const shx = ss_().getSheetByName(sheetName2);
    if (!shx) return;
    const header = shx.getDataRange().getValues()[0].map(String);
    const iForm = header.indexOf('FORM_ID');
    if (iForm < 0) return;
    const vals = shx.getDataRange().getValues();
    for (let i = vals.length; i >= 2; i--) {
      if (String(vals[i - 1][iForm]) === id) shx.deleteRow(i);
    }
  });
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'FORM_DELETE', entity:'FORM', entity_id: id, form_id: id, form_judul: judul,
    detail:'Dihapus', before: values, status:'OK' });
  invalidateEnsureCache_();
  return { ok:true, message:'Form dihapus' };
}

/* ===== LINK FORM (SLUG) ===== */
function formResolveLink_(b) {
  const slug = (b.slug || '').trim().toLowerCase();
  const id   = (b.id || '').trim();
  if (!slug && !id) return { ok:false, error:'slug atau id wajib' };
  const forms = readObjects_('FORMS');
  const f = forms.find(x =>
    (slug && String(x.SLUG||'').toLowerCase() === slug) ||
    (id && String(x.ID) === id)
  );
  if (!f) return { ok:false, error:'Form tidak ditemukan' };
  if (String(f.STATUS||'').toUpperCase() !== 'PUBLISHED') return { ok:false, error:'Form belum dipublish' };
  if (String(f.LINK_AKTIF||'YA').toUpperCase() === 'TIDAK') return { ok:false, error:'Link form sedang dinonaktifkan' };
  if (f.LINK_EXPIRED) {
    const exp = new Date(String(f.LINK_EXPIRED).replace(' ', 'T'));
    if (!isNaN(exp.getTime()) && Date.now() > exp.getTime()) {
      return { ok:false, error:'Link form sudah kadaluarsa' };
    }
  }
  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === String(f.ID));
  const allUsers = readObjects_('MASTER_PEGAWAI');
  const me = b.username ? getUserInfo_(b.username) : null;
  const mapped = mapForm_(f, fields, null, allUsers);
  if (me) {
    mapped.IS_CREATOR = String(me.USERNAME||'').trim() === String(f.CREATED_BY||'').trim();
    mapped.CAN_INPUT = canInputForm_(me, f);
  } else {
    mapped.IS_CREATOR = false;
    mapped.CAN_INPUT = false;
  }
  return { ok:true, data: mapped };
}

function formSetLink_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  const r = findRowByCol_('FORMS', 'ID', id);
  if (r < 0) return { ok:false, error:'Form tidak ditemukan' };
  const sh = ss_().getSheetByName('FORMS');
  const head = sh.getDataRange().getValues()[0].map(String);
  const iSlug = head.indexOf('SLUG');
  const iAktif = head.indexOf('LINK_AKTIF');
  const iExp = head.indexOf('LINK_EXPIRED');
  const iCreatedBy = head.indexOf('CREATED_BY');
  const createdBy = sh.getRange(r, iCreatedBy + 1).getValue();
  if (!isSuperAdmin_(me) && String(createdBy||'').trim() !== username) {
    return { ok:false, error:'Hanya pembuat form yang boleh atur link' };
  }
  if (iSlug >= 0 && b.slug !== undefined) {
    let slug = makeSlug_(b.slug);
    if (!slug) return { ok:false, error:'Slug tidak valid' };
    const forms = readObjects_('FORMS');
    const dup = forms.find(x => String(x.ID) !== String(id) && String(x.SLUG||'').toLowerCase() === slug.toLowerCase());
    if (dup) return { ok:false, error:'Slug sudah dipakai form lain' };
    sh.getRange(r, iSlug + 1).setValue(slug);
  }
  if (iAktif >= 0 && b.link_aktif !== undefined) {
    sh.getRange(r, iAktif + 1).setValue(b.link_aktif ? 'YA' : 'TIDAK');
  }
  if (iExp >= 0 && b.link_expired !== undefined) {
    sh.getRange(r, iExp + 1).setValue(b.link_expired || '');
  }
  writeLog_({ username, nama_user: me.NAMA_LENGKAP||'', role: me.HAK_AKSES||'',
    action:'FORM_LINK_SET', entity:'FORM', entity_id: id, detail:'Atur link form', status:'OK' });
  return { ok:true, message:'Link form diperbarui' };
}

/* ============================================================
   SUBMISSIONS + POINT
   ============================================================ */
function computeLevelSaatIni_(s) {
  const v1 = String(s.STATUS_V1 || '').toUpperCase();
  const v2 = String(s.STATUS_V2 || '').toUpperCase();
  const v3 = String(s.STATUS_V3 || '').toUpperCase();
  const has2 = !!s.VERIFIKATOR_2, has3 = !!s.VERIFIKATOR_3;
  if (String(s.STATUS || '').toUpperCase() !== 'MENUNGGU_VERIFIKASI') return 0;
  if (v1 === 'REJECTED' || v2 === 'REJECTED' || v3 === 'REJECTED') return 0;
  if (v1 !== 'APPROVED') return 1;
  if (has2 && v2 !== 'APPROVED') return 2;
  if (has3 && v3 !== 'APPROVED') return 3;
  return 0;
}

function hitungPoinSubmission_(form, fields, data) {
  const detail = {};
  const poinDasar = (form.POIN_DASAR !== '' && form.POIN_DASAR !== undefined && form.POIN_DASAR !== null)
    ? Number(form.POIN_DASAR) : 1;
  let total = poinDasar;
  detail.BASE = poinDasar;
  detail.FIELDS = {};
  (fields || []).forEach(f => {
    const val = data[f.LABEL];
    const isEmpty = val === undefined || val === null || val === '' ||
      (Array.isArray(val) && val.length === 0) ||
      (f.TIPE === 'upload' && (!Array.isArray(val) || val.length === 0));
    if (isEmpty) return;
    const pf = Number(f.POIN_FIELD || 0);
    let p = 0;
    if (pf > 0) p = pf;
    else if (f.TIPE === 'upload') p = 1;
    if (p > 0) {
      detail.FIELDS[f.LABEL] = p;
      total += p;
    }
  });
  detail.TOTAL = total;
  return detail;
}

function catatPoin_(submission, user, form, poinDetail) {
  try {
    const sh = ensureSheet_('POINT', HEADER_POINT).sheet;
    const instTipe = String(user.INSTANSI || '').toLowerCase().includes('kelurahan') ? 'KELURAHAN'
      : (String(user.INSTANSI || '').toLowerCase().includes('kecamatan') ? 'KECAMATAN' : '');
    const tahun = String(form.TAHUN || '').trim() || String(form.CREATED_AT || '').substring(0, 4);
    const base = poinDetail.BASE || 0;
    if (base > 0) {
      sh.appendRow([nowStr_(), user.USERNAME || '', user.NAMA_LENGKAP || user.NAMA || '', user.HAK_AKSES || 'User',
        user.INSTANSI || '', instTipe, tahun, form.ID || '', form.JUDUL || '', submission.ID || '',
        base, 'BASE', 'Poin dasar form']);
    }
    Object.keys(poinDetail.FIELDS || {}).forEach(label => {
      const p = Number(poinDetail.FIELDS[label] || 0);
      if (p <= 0) return;
      const f = (form.FIELDS || []).find(x => x.LABEL === label);
      const jenis = (f && f.TIPE === 'upload') ? 'UPLOAD' : 'FIELD';
      sh.appendRow([nowStr_(), user.USERNAME || '', user.NAMA_LENGKAP || user.NAMA || '', user.HAK_AKSES || 'User',
        user.INSTANSI || '', instTipe, tahun, form.ID || '', form.JUDUL || '', submission.ID || '',
        p, jenis, (jenis === 'UPLOAD' ? 'Poin upload ' : 'Poin field ') + label]);
    });
  } catch (err) { console.warn('catatPoin gagal:', err.message); }
}

function catatPoinReversal_(submission, user, form, poinTotal) {
  try {
    const sh = ensureSheet_('POINT', HEADER_POINT).sheet;
    const instTipe = String(user.INSTANSI || '').toLowerCase().includes('kelurahan') ? 'KELURAHAN'
      : (String(user.INSTANSI || '').toLowerCase().includes('kecamatan') ? 'KECAMATAN' : '');
    const tahun = String(form.TAHUN || '').trim() || String(form.CREATED_AT || '').substring(0, 4);
    sh.appendRow([nowStr_(), user.USERNAME || '', user.NAMA_LENGKAP || user.NAMA || '', user.HAK_AKSES || 'User',
      user.INSTANSI || '', instTipe, tahun, form.ID || '', form.JUDUL || '', submission.ID || '',
      -Math.abs(Number(poinTotal || 0)), 'REVERSAL', 'Pembatalan poin (submission dihapus)']);
  } catch(_) {}
}

function catatPoinVerifikator_(sub, verifier, decision, form) {
  try {
    const sh = ensureSheet_('POINT', HEADER_POINT).sheet;
    const instTipe = String(verifier.INSTANSI || '').toLowerCase().includes('kelurahan') ? 'KELURAHAN'
      : (String(verifier.INSTANSI || '').toLowerCase().includes('kecamatan') ? 'KECAMATAN' : '');
    const tahun = String(form.TAHUN || '').trim() || String(form.CREATED_AT || '').substring(0, 4);
    const jenis = decision === 'approve' ? 'VERIFY_APPROVE' : 'VERIFY_REJECT';
    sh.appendRow([nowStr_(), verifier.USERNAME || '', verifier.NAMA_LENGKAP || verifier.NAMA || '', verifier.HAK_AKSES || 'User',
      verifier.INSTANSI || '', instTipe, tahun, form.ID || '', form.JUDUL || '', sub.ID || '',
      1, jenis, (decision === 'approve' ? 'Verifikasi setuju' : 'Verifikasi tolak/revisi')]);
  } catch(_) {}
}

function submissionList_(b) {
  const username = (b.username || '').trim();
  const formId = (b.form_id || '').trim();
  if (!formId) return { ok:false, error:'form_id wajib' };
  const subs = readObjects_('SUBMISSIONS').filter(s => String(s.FORM_ID) === String(formId));
  const me = username ? getUserInfo_(username) : null;
  const myName = me ? String(me.NAMA_LENGKAP || '').trim() : '';
  const data = subs.map(s => {
    const level = computeLevelSaatIni_(s);
    const canVerify = isSuperAdmin_(me) ? level > 0 : (level > 0 && (
      (level === 1 && String(s.VERIFIKATOR_1 || '').trim() === myName) ||
      (level === 2 && String(s.VERIFIKATOR_2 || '').trim() === myName) ||
      (level === 3 && String(s.VERIFIKATOR_3 || '').trim() === myName)
    ));
    return Object.assign({}, s, { LEVEL_SAAT_INI: level, CAN_VERIFY: canVerify });
  });
  return { ok:true, data };
}

function submissionGet_(b) {
  const id = (b.id || '').trim();
  if (!id) return { ok:false, error:'id wajib' };
  const s = readObjects_('SUBMISSIONS').find(x => String(x.ID) === String(id));
  if (!s) return { ok:false, error:'Submission tidak ditemukan' };
  const form = readObjects_('FORMS').find(f => String(f.ID) === String(s.FORM_ID));
  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === String(s.FORM_ID));
  const allUsers = readObjects_('MASTER_PEGAWAI');
  return { ok:true, data: { submission: s, form: form ? mapForm_(form, fields, null, allUsers) : null } };
}

function submissionAdd_(b) {
  const username = (b.username || '').trim();
  const formId = (b.form_id || '').trim();
  if (!username || !formId) return { ok:false, error:'username & form_id wajib' };
  const u = getUserInfo_(username);
  if (!u) return { ok:false, error:'User tidak valid' };
  const form = readObjects_('FORMS').find(f => String(f.ID) === formId);
  if (!form) return { ok:false, error:'Form tidak ditemukan' };
  if (String(form.STATUS || '').toUpperCase() !== 'PUBLISHED') return { ok:false, error:'Form belum dipublish' };
  if (!canInputForm_(u, form)) return { ok:false, error:'Anda tidak berhak mengisi form ini' };

  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === formId);
  const payload = b.payload || {};
  const data = payload.DATA || {};
  const pj = payload.PENANGGUNG_JAWAB || '';
  if (!pj) return { ok:false, error:'Pegawai Penanggung Jawab wajib' };

  const tahunForm = String(form.TAHUN || '').trim();
  if (tahunForm) {
    const y = parseInt(tahunForm, 10);
    if (!isNaN(y)) {
      for (let i = 0; i < fields.length; i++) {
        const f = fields[i];
        if (String(f.TIPE||'') === 'tanggal') {
          const v = String(data[f.LABEL] || '').trim();
          if (v) {
            const d = new Date(v);
            if (!isNaN(d.getTime())) {
              const yy = d.getFullYear();
              if (yy !== y) return { ok:false, error:'Tanggal "' + f.LABEL + '" harus di tahun ' + y };
            }
          }
        }
      }
    }
  }

  const isVerif = String(form.BUTUH_VERIFIKASI).toUpperCase() === 'YA';
  let v1 = form.VERIFIKATOR_1 || '', v2 = form.VERIFIKATOR_2 || '', v3 = form.VERIFIKATOR_3 || '';

  if (isVerif) {
    const pegawai = readObjects_('MASTER_PEGAWAI');
    const userInstansi = String(u.INSTANSI || '').trim();
    const isUserKelurahan = /kelurahan/i.test(userInstansi);
    const camat = pegawai.find(x => /camat/i.test(String(x.JABATAN || '')) && String(x.STATUS_HIRARKI || 'AKTIF').toUpperCase() === 'AKTIF');
    const namaCamat = camat ? camat.NAMA : '';

    if (form.INSTANSI_TARGET === 'Semua Instansi' || form.INSTANSI_TARGET === 'Semua Kelurahan') {
      if (isUserKelurahan) {
        const lurah = pegawai.find(x => /lurah/i.test(String(x.JABATAN || '')) && String(x.INSTANSI || '').toLowerCase() === userInstansi.toLowerCase());
        v2 = lurah ? lurah.NAMA : '';
        v3 = namaCamat;
      } else { v2 = namaCamat; v3 = ''; }
    } else if (/kecamatan/i.test(form.INSTANSI_TARGET)) {
      v2 = namaCamat; v3 = '';
    } else {
      const lurah = pegawai.find(x => /lurah/i.test(String(x.JABATAN || '')) && String(x.INSTANSI || '').toLowerCase() === form.INSTANSI_TARGET.toLowerCase());
      v2 = lurah ? lurah.NAMA : '';
      v3 = namaCamat;
    }
  }

  const folderName = sanitizePath_(form.JUDUL);
  getOrCreateSubFolder_(folderName);
  const files = Array.isArray(payload.FILES) ? payload.FILES : [];
  const uploadMeta = {};
  for (const f of files) {
    if (!f || !f.dataUrl) continue;
    try {
      const up = uploadDataUrl_(f.dataUrl, folderName);
      if (!uploadMeta[f.fieldLabel]) uploadMeta[f.fieldLabel] = [];
      uploadMeta[f.fieldLabel].push({ url: up.url, name: up.name, id: up.id });
    } catch (err) {
      return { ok:false, error:'Upload gagal (' + (f.fieldLabel || '') + '): ' + err.message };
    }
  }
  Object.keys(uploadMeta).forEach(k => { data[k] = uploadMeta[k]; });

  const id = 'S' + Date.now();
  const now = nowStr_();
  const status = isVerif ? 'MENUNGGU_VERIFIKASI' : 'SELESAI';

  const mappedFields = fields.map(x => ({
    LABEL: x.LABEL, TIPE: x.TIPE, POIN_FIELD: Number(x.POIN_FIELD || 0)
  }));
  const poinDetail = hitungPoinSubmission_(form, mappedFields, data);
  const poinTotal = poinDetail.TOTAL || 0;

  ensureSheet_('SUBMISSIONS', HEADER_SUBMISSIONS).sheet.appendRow([
    id, formId, username, u.NAMA_LENGKAP || '', JSON.stringify(data), status,
    pj, v1, v2, v3,
    isVerif ? 'PENDING' : '', (isVerif && v2) ? 'PENDING' : '', (isVerif && v3) ? 'PENDING' : '',
    now, now, '',
    poinTotal, JSON.stringify(poinDetail)
  ]);

  const formSheet = ensureFormSheet_(form.JUDUL, fields);
  const rowSheet = [id, now, username, u.NAMA_LENGKAP || '', status];
  fields.forEach(f => rowSheet.push(serializeValue_(f, data[f.LABEL])));
  formSheet.appendRow(rowSheet);

  if (!isVerif) {
    catatPoin_( { ID: id }, u, { ID: formId, JUDUL: form.JUDUL, TAHUN: form.TAHUN, CREATED_AT: form.CREATED_AT,
      FIELDS: mappedFields }, poinDetail );
  }

  writeLog_({ username, nama_user: u.NAMA_LENGKAP || '', role: u.HAK_AKSES || '',
    action:'SUBMISSION_ADD', entity:'SUBMISSION', entity_id: id, form_id: formId, form_judul: form.JUDUL,
    detail:'Submit', after: { status, verifikator: { v1, v2, v3 }, poin: poinTotal }, status:'OK' });
  return { ok:true, id, message:'Data tersimpan', status };
}

function submissionUpdate_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  const r = findRowByCol_('SUBMISSIONS', 'ID', id);
  if (r < 0) return { ok:false, error:'Submission tidak ditemukan' };
  const sh = ss_().getSheetByName('SUBMISSIONS');
  const values = sh.getRange(r, 1, 1, HEADER_SUBMISSIONS.length).getValues()[0];
  const before = values.slice();
  const formId = values[1];
  const payload = b.payload || {};
  const data = payload.DATA || {};
  if (payload.PENANGGUNG_JAWAB) values[6] = payload.PENANGGUNG_JAWAB;
  values[4] = JSON.stringify(data);
  values[14] = nowStr_();
  sh.getRange(r, 1, 1, values.length).setValues([values]);

  const form = readObjects_('FORMS').find(f => String(f.ID) === formId);
  const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === formId);
  if (form) {
    const formSheet = ss_().getSheetByName('FORM_' + sanitizeSheetName_(form.JUDUL));
    if (formSheet) {
      const vals = formSheet.getDataRange().getValues();
      const head = vals[0].map(String);
      const idxId = head.indexOf('ID_SUBMISSION');
      for (let i = 1; i < vals.length; i++) {
        if (String(vals[i][idxId]) === id) {
          const newRow = [id, vals[i][1], values[2], values[3], values[5]];
          fields.forEach(f => newRow.push(serializeValue_(f, data[f.LABEL])));
          formSheet.getRange(i + 1, 1, 1, newRow.length).setValues([newRow]);
          break;
        }
      }
    }
  }
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'SUBMISSION_UPDATE', entity:'SUBMISSION', entity_id: id, form_id: formId,
    form_judul: form ? form.JUDUL : '', detail:'Update', before, after: values, status:'OK' });
  return { ok:true, message:'Submission diperbarui' };
}

function submissionDelete_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const id = (b.id || '').trim();
  const r = findRowByCol_('SUBMISSIONS', 'ID', id);
  if (r < 0) return { ok:false, error:'Submission tidak ditemukan' };
  const sh = ss_().getSheetByName('SUBMISSIONS');
  const values = sh.getRange(r, 1, 1, HEADER_SUBMISSIONS.length).getValues()[0];
  const formId = values[1];
  const dataJson = values[4];
  const form = readObjects_('FORMS').find(f => String(f.ID) === formId);

  const st = String(values[5] || '').toUpperCase();
  const poinTotal = Number(values[16] || 0);
  if (poinTotal > 0 && (st === 'SELESAI' || st === 'TERVERIFIKASI')) {
    const pengisi = getUserInfo_(values[2]);
    if (pengisi && form) catatPoinReversal_( { ID: id }, pengisi, form, poinTotal );
  }

  try {
    const data = JSON.parse(dataJson || '{}');
    const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === formId);
    fields.forEach(f => {
      if (f.TIPE === 'upload') {
        const v = data[f.LABEL];
        if (Array.isArray(v)) v.forEach(x => trashFileByUrl_(x.url || x));
        else if (v) trashFileByUrl_(String(v));
      }
    });
  } catch(_) {}
  sh.deleteRow(r);
  if (form) {
    const formSheet = ss_().getSheetByName('FORM_' + sanitizeSheetName_(form.JUDUL));
    if (formSheet) {
      const vals = formSheet.getDataRange().getValues();
      const head = vals[0].map(String);
      const idxId = head.indexOf('ID_SUBMISSION');
      for (let i = 1; i < vals.length; i++) {
        if (String(vals[i][idxId]) === id) { formSheet.deleteRow(i + 1); break; }
      }
    }
  }
  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'SUBMISSION_DELETE', entity:'SUBMISSION', entity_id: id, form_id: formId,
    form_judul: form ? form.JUDUL : '', detail:'Dihapus', before: values, status:'OK' });
  return { ok:true, message:'Submission dihapus' };
}

function submissionVerify_(b) {
  const username = (b.username || '').trim();
  const id = (b.id || '').trim();
  const decision = (b.decision || '').toLowerCase();
  const catatan = (b.catatan || '').trim();
  if (!username || !id) return { ok:false, error:'Field wajib belum lengkap' };
  if (!['approve','reject'].includes(decision)) return { ok:false, error:'Decision tidak valid' };
  if (decision === 'reject' && !catatan) return { ok:false, error:'Catatan wajib saat menolak' };

  const me = getUserInfo_(username);
  if (!me) return { ok:false, error:'User tidak valid' };
  const myName = String(me.NAMA_LENGKAP || '').trim();
  const superAdmin = isSuperAdmin_(me);

  const r = findRowByCol_('SUBMISSIONS', 'ID', id);
  if (r < 0) return { ok:false, error:'Submission tidak ditemukan' };
  const sh = ss_().getSheetByName('SUBMISSIONS');
  const values = sh.getRange(r, 1, 1, HEADER_SUBMISSIONS.length).getValues()[0];
  const s = {}; HEADER_SUBMISSIONS.forEach((h, i) => s[h] = values[i]);
  const level = computeLevelSaatIni_(s);
  if (level === 0) return { ok:false, error:'Submission tidak dalam status menunggu verifikasi' };

  const expectedName = level === 1 ? s.VERIFIKATOR_1 : (level === 2 ? s.VERIFIKATOR_2 : s.VERIFIKATOR_3);
  if (!superAdmin && String(expectedName || '').trim() !== myName) {
    return { ok:false, error:'Anda bukan verifikator untuk giliran ini' };
  }

  const idxV = HEADER_SUBMISSIONS.indexOf('STATUS_V' + level);
  const idxStatus = HEADER_SUBMISSIONS.indexOf('STATUS');
  const idxCatatan = HEADER_SUBMISSIONS.indexOf('CATATAN_ADMIN');
  const prevStatus = String(values[idxStatus] || '').toUpperCase();
  values[idxV] = decision === 'approve' ? 'APPROVED' : 'REJECTED';

  if (decision === 'reject') {
    values[idxStatus] = 'REVISI';
    values[idxCatatan] = catatan;
  } else {
    const has3 = !!s.VERIFIKATOR_3, has2 = !!s.VERIFIKATOR_2;
    let allDone = false;
    if (has3) allDone = (values[HEADER_SUBMISSIONS.indexOf('STATUS_V1')] === 'APPROVED'
      && values[HEADER_SUBMISSIONS.indexOf('STATUS_V2')] === 'APPROVED'
      && values[HEADER_SUBMISSIONS.indexOf('STATUS_V3')] === 'APPROVED');
    else if (has2) allDone = (values[HEADER_SUBMISSIONS.indexOf('STATUS_V1')] === 'APPROVED'
      && values[HEADER_SUBMISSIONS.indexOf('STATUS_V2')] === 'APPROVED');
    else allDone = (values[HEADER_SUBMISSIONS.indexOf('STATUS_V1')] === 'APPROVED');
    values[idxStatus] = allDone ? 'TERVERIFIKASI' : 'MENUNGGU_VERIFIKASI';
  }
  values[HEADER_SUBMISSIONS.indexOf('UPDATED_AT')] = nowStr_();
  sh.getRange(r, 1, 1, values.length).setValues([values]);

  const form = readObjects_('FORMS').find(f => String(f.ID) === String(s.FORM_ID));
  const newStatus = String(values[idxStatus] || '').toUpperCase();

  catatPoinVerifikator_( { ID: id }, me, decision, form || { ID: s.FORM_ID, JUDUL: '', TAHUN: '', CREATED_AT: '' } );

  if (decision === 'approve' && newStatus === 'TERVERIFIKASI' && prevStatus !== 'TERVERIFIKASI') {
    const pengisi = getUserInfo_(s.USERNAME_PENGISI);
    if (pengisi && form) {
      let poinDetail = null;
      try { poinDetail = JSON.parse(s.POIN_DETAIL || 'null'); } catch(_) {}
      if (!poinDetail || !poinDetail.TOTAL) {
        const fields = readObjects_('FORM_FIELDS').filter(x => String(x.FORM_ID) === String(s.FORM_ID));
        const data = JSON.parse(s.DATA_JSON || '{}');
        poinDetail = hitungPoinSubmission_(form, fields.map(x=>({LABEL:x.LABEL, TIPE:x.TIPE, POIN_FIELD:Number(x.POIN_FIELD||0)})), data);
      }
      catatPoin_( { ID: id }, pengisi, { ID: form.ID, JUDUL: form.JUDUL, TAHUN: form.TAHUN, CREATED_AT: form.CREATED_AT,
        FIELDS: (form.FIELDS || []).map(x=>({ LABEL: x.LABEL, TIPE: x.TIPE })) }, poinDetail );
    }
  }

  writeLog_({ username, nama_user: me.NAMA_LENGKAP || '', role: me.HAK_AKSES || '',
    action:'SUBMISSION_VERIFY_L' + level, entity:'SUBMISSION', entity_id: id,
    form_id: s.FORM_ID, form_judul: form ? form.JUDUL : '',
    detail: decision + (catatan ? ' | ' + catatan : ''), after: { status: newStatus }, status:'OK' });
  return { ok:true, message:'Verifikasi tersimpan', status: newStatus };
}

/* ============================================================
   LEADERBOARD & RIWAYAT POIN
   ============================================================ */
function getLeaderboard_(b) {
  const instFilter = (b.instansi || '').trim();
  const tahunFilter = (b.tahun || '').trim();
  const periode = (b.periode || '').trim().toLowerCase();
  const now = new Date();
  const curYear = String(now.getFullYear());
  const curMonth = now.getMonth();
  const points = readObjects_('POINT');
  const pegawai = readObjects_('MASTER_PEGAWAI');
  const pegMap = {};
  pegawai.forEach(p => pegMap[String(p.USERNAME||'').toLowerCase()] = p);

  const agg = {};
  points.forEach(p => {
    const ts = String(p.TIMESTAMP || '');
    const pointYear = String(p.TAHUN || '').trim() || ts.substring(0, 4);
    if (tahunFilter && pointYear !== tahunFilter) return;
    if (periode === 'tahun' && pointYear !== curYear) return;
    if (periode === 'bulan') {
      const d = new Date(ts.replace(' ', 'T'));
      if (isNaN(d.getTime())) return;
      if (d.getFullYear() !== now.getFullYear() || d.getMonth() !== curMonth) return;
    }
    const inst = String(p.INSTANSI || '').trim();
    if (instFilter && instFilter !== 'Semua Instansi' && instFilter !== 'Semua Kelurahan') {
      if (inst.toLowerCase() !== instFilter.toLowerCase()) return;
    } else if (instFilter === 'Semua Kelurahan') {
      if (!/kelurahan/i.test(inst)) return;
    }
    const un = String(p.USERNAME || '').toLowerCase();
    if (!un) return;
    if (!agg[un]) agg[un] = {
      username: p.USERNAME || '', nama: p.NAMA_USER || '', role: p.ROLE || 'User',
      instansi: inst, tipe_instansi: p.TIPE_INSTANSI || '',
      total: 0, poin_pengisi: 0, poin_verif_approve: 0, poin_verif_reject: 0,
      jumlah_form: 0, jumlah_upload: 0
    };
    const poin = Number(p.POIN || 0);
    const jenis = String(p.JENIS || '').toUpperCase();
    agg[un].total += poin;
    if (jenis === 'VERIFY_APPROVE') agg[un].poin_verif_approve += poin;
    else if (jenis === 'VERIFY_REJECT') agg[un].poin_verif_reject += poin;
    else {
      agg[un].poin_pengisi += poin;
      if (jenis === 'BASE') agg[un].jumlah_form += 1;
      if (jenis === 'UPLOAD') agg[un].jumlah_upload += 1;
    }
  });

  Object.keys(agg).forEach(un => {
    const p = pegMap[un] || {};
    if (p.FOTO_PROFIL) agg[un].foto = p.FOTO_PROFIL;
    if (p.JABATAN) agg[un].jabatan = p.JABATAN;
    if (p.NAMA) agg[un].nama = agg[un].nama || p.NAMA;
    if (p.INSTANSI) agg[un].instansi = agg[un].instansi || p.INSTANSI;
    if (p.TIPE_INSTANSI) agg[un].tipe_instansi = agg[un].tipe_instansi || p.TIPE_INSTANSI;
  });

  const all = Object.values(agg);
  const pengisi = all.filter(x => x.poin_pengisi !== 0)
    .sort((a, b) => b.poin_pengisi - a.poin_pengisi || b.jumlah_form - a.jumlah_form);
  const verifikator = all.filter(x => (x.poin_verif_approve + x.poin_verif_reject) !== 0)
    .sort((a, b) => (b.poin_verif_approve + b.poin_verif_reject) - (a.poin_verif_approve + a.poin_verif_reject));

  return { ok:true, data: { pengisi, verifikator } };
}

function getPointHistory_(b) {
  const username = (b.username || '').trim();
  const target = (b.target || username).trim();
  const me = getUserInfo_(username);
  if (!me) return { ok:false, error:'Session tidak valid' };
  if (!isAdmin_(me) && String(me.USERNAME||'').toLowerCase() !== target.toLowerCase()) {
    return { ok:false, error:'Akses ditolak' };
  }
  const tahunFilter = (b.tahun || '').trim();
  const points = readObjects_('POINT').filter(p => {
    if (String(p.USERNAME||'').toLowerCase() !== target.toLowerCase()) return false;
    if (tahunFilter && String(p.TAHUN||'').trim() !== tahunFilter) return false;
    return true;
  });
  points.sort((a, b) => String(b.TIMESTAMP||'').localeCompare(String(a.TIMESTAMP||'')));
  return { ok:true, data: points };
}

/* ============================================================
   LOG
   ============================================================ */
function logList_(b) {
  const username = (b.username || '').trim();
  const me = getUserInfo_(username);
  if (!me || !isAdmin_(me)) return { ok:false, error:'Hanya Admin/Super Admin' };
  const rows = readObjects_('LOG');
  rows.sort((a, b) => String(b.TIMESTAMP || '').localeCompare(String(a.TIMESTAMP || '')));
  return { ok:true, data: rows.slice(0, Number(b.limit || 200)) };
}


/* ============================================================
   GLOBAL THEME REGISTRY — CSS + JS PER FOLDER
   ============================================================ */
const HEADER_THEMES = ['THEME_ID','THEME_NAME','THEME_FOLDER','CSS_FILE','JS_FILE','STATUS','CREATED_AT','CREATED_BY'];

function normalizeThemeFolder_(value) {
  const folder = String(value || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!folder || folder.length > 80 || !/^[a-z0-9 _-]+$/i.test(folder) || folder === '.' || folder === '..') {
    throw new Error('Nama folder tema tidak valid. Gunakan huruf, angka, spasi, _ atau -');
  }
  return folder;
}
function normalizeThemeAsset_(value, ext, label) {
  const file = String(value || '').trim();
  const re = ext === 'css' ? /^[a-z0-9_-]+\.css$/i : /^[a-z0-9_-]+\.js$/i;
  if (!re.test(file)) throw new Error(label + ' harus berupa nama file .' + ext + ' tanpa path');
  return file;
}
function themeObjectFromRow_(row) {
  const folder = String(row[2] || '').trim();
  const css = String(row[3] || '').trim();
  const js = String(row[4] || '').trim();
  return {
    THEME_ID:String(row[0] || '').trim(),
    THEME_NAME:String(row[1] || '').trim(),
    THEME_FOLDER:folder,
    CSS_FILE:css,
    JS_FILE:js,
    CSS_PATH:'tema/' + folder + '/' + css,
    JS_PATH:'tema/' + folder + '/' + js,
    STATUS:String(row[5] || 'AKTIF').trim().toUpperCase()
  };
}
function migrateThemeRegistry_() {
  const sh = ensureSheet_('THEMES', HEADER_THEMES).sheet;
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return sh;
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const name = String(row[1] || '').trim();
    let folder = String(row[2] || '').trim();
    let css = String(row[3] || '').trim();
    let js = String(row[4] || '').trim();

    // Legacy rows sometimes stored the entire relative path in CSS_FILE.
    if (css && !js) {
      let m = css.match(/^tema\/(.+?)\/([a-z0-9_-]+\.css)$/i);
      if (m) {
        folder = m[1];
        css = m[2];
      } else {
        m = css.match(/^tema\/([a-z0-9_-]+\.css)$/i);
        if (m) {
          css = m[1];
          folder = css.replace(/\.css$/i, '').replace(/[_-]+/g, ' ')
            .replace(/\b\w/g, ch => ch.toUpperCase());
        } else if (/^[a-z0-9_-]+\.css$/i.test(css)) {
          folder = folder || name || css.replace(/\.css$/i, '').replace(/[_-]+/g, ' ');
        }
      }
      if (css && /\.css$/i.test(css)) js = css.replace(/\.css$/i, '.js');
    }
    if (folder && css && js) {
      sh.getRange(i + 1, 3, 1, 3).setValues([[folder, css, js]]);
    }
  }
  return sh;
}

function getThemes_() {
  const sh = migrateThemeRegistry_();
  const values = sh.getDataRange().getValues();
  const data = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (String(row[0] || '').trim() && String(row[1] || '').trim() &&
        String(row[2] || '').trim() && String(row[3] || '').trim() &&
        String(row[4] || '').trim() &&
        String(row[5] || 'AKTIF').trim().toUpperCase() !== 'NONAKTIF') {
      data.push(themeObjectFromRow_(row));
    }
  }
  const settings = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet.getDataRange().getValues();
  let activeId = '';
  for (let i = 1; i < settings.length; i++) {
    if (String(settings[i][0] || '').trim() === 'ACTIVE_THEME_ID') {
      activeId = String(settings[i][1] || '').trim();
      break;
    }
  }
  let active = data.find(t => t.THEME_ID === activeId) || null;
  // Compatibility: migrate the previous flat CSS setting to a matching registered theme if possible.
  if (!active) {
    let legacyCss = '';
    for (let i = 1; i < settings.length; i++) {
      if (String(settings[i][0] || '').trim() === 'ACTIVE_THEME_CSS') legacyCss = String(settings[i][1] || '').trim();
    }
    active = data.find(t => t.CSS_FILE === legacyCss || t.CSS_PATH === legacyCss) || null;
  }
  return { ok:true, data:{ themes:data, active_theme:active, active_theme_id:active ? active.THEME_ID : '' } };
}
function addTheme_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin yang dapat menambahkan tema');
  const name = String(b.theme_name || '').trim();
  let folderInput = String(b.theme_folder || '').trim();
  let cssInput = String(b.css_file || '').trim();
  let jsInput = String(b.js_file || '').trim();
  // Backward compatibility for older Editor versions that submitted tema/hari_guru.css.
  const legacyPath = cssInput.match(/^tema\/([a-z0-9 _-]+)\/([a-z0-9_-]+\.css)$/i);
  if (legacyPath) {
    if (!folderInput) folderInput = legacyPath[1];
    cssInput = legacyPath[2];
  }
  const folder = normalizeThemeFolder_(folderInput || name);
  const css = normalizeThemeAsset_(cssInput, 'css', 'File CSS');
  if (!jsInput) jsInput = css.replace(/\.css$/i, '.js');
  const js = normalizeThemeAsset_(jsInput, 'js', 'File JS');
  if (name.length < 2 || name.length > 80) throw new Error('Nama tema harus 2–80 karakter');
  const sh = migrateThemeRegistry_();
  const values = sh.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    const old = themeObjectFromRow_(values[i]);
    if (old.THEME_NAME.toLowerCase() === name.toLowerCase()) throw new Error('Nama tema sudah terdaftar');
    if (old.THEME_FOLDER.toLowerCase() === folder.toLowerCase()) throw new Error('Folder tema sudah terdaftar');
  }
  const id = 'THEME_' + Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
  sh.appendRow([id, name, folder, css, js, 'AKTIF', new Date(), me.USERNAME || '']);
  writeLog_({ username:me.USERNAME, nama_user:me.NAMA_LENGKAP || '', role:me.HAK_AKSES || '',
    action:'THEME_REGISTER', entity:'THEMES', entity_id:id,
    detail:name + ' (tema/' + folder + '/' + css + ', tema/' + folder + '/' + js + ')', status:'OK' });
  return { ok:true, message:'Tema berhasil didaftarkan', data:{ THEME_ID:id, THEME_NAME:name, THEME_FOLDER:folder, CSS_FILE:css, JS_FILE:js } };
}
function setActiveTheme_(b) {
  const me = getUserInfo_((b.username || '').trim());
  if (!me || !isAdmin_(me)) throw new Error('Hanya Admin/Super Admin yang dapat mengaktifkan tema');
  const id = String(b.theme_id || '').trim();
  const sh = ensureSheet_('THEMES', HEADER_THEMES).sheet;
  const values = sh.getDataRange().getValues();
  let chosen = null;
  for (let i = 1; i < values.length; i++) {
    const item = themeObjectFromRow_(values[i]);
    if (item.THEME_ID === id && item.STATUS !== 'NONAKTIF') { chosen = item; break; }
  }
  if (!chosen) throw new Error('Tema tidak ditemukan atau berstatus nonaktif');
  const settings = ensureSheet_('SETTINGS', HEADER_SETTINGS).sheet;
  const settingValues = settings.getDataRange().getValues();
  const update = { ACTIVE_THEME_ID:id, ACTIVE_THEME_CSS:chosen.CSS_PATH, ACTIVE_THEME_JS:chosen.JS_PATH };
  Object.keys(update).forEach(key => {
    let found = false;
    for (let i = 1; i < settingValues.length; i++) {
      if (String(settingValues[i][0] || '').trim() === key) {
        settings.getRange(i + 1, 2).setValue(update[key]); found = true; break;
      }
    }
    if (!found) settings.appendRow([key, update[key]]);
  });
  writeLog_({ username:me.USERNAME, nama_user:me.NAMA_LENGKAP || '', role:me.HAK_AKSES || '',
    action:'THEME_ACTIVATE', entity:'SETTINGS', entity_id:'ACTIVE_THEME_ID',
    detail:chosen.THEME_NAME + ' -> ' + chosen.CSS_PATH + ' + ' + chosen.JS_PATH,
    after:{THEME_ID:id,CSS_PATH:chosen.CSS_PATH,JS_PATH:chosen.JS_PATH}, status:'OK' });
  return { ok:true, message:'Tema global berhasil diaktifkan', data:chosen };
}

/* ============================================================
   ROUTER
   ============================================================ */
function doPost(e) {
  try {
    const warnings = ensureAllCached_();
    let body = {};
    try { body = JSON.parse(e.postData.contents || '{}'); }
    catch(_) { throw new Error('Body bukan JSON'); }
    const action = body.action || '';
    let result;
    switch (action) {
      case 'login':                result = login_(body); break;
      case 'verifyPassword':       result = verifyPassword_(body); break;
      case 'getCaptcha':           result = getCaptcha_(body); break;
      case 'ensureCheck':          result = { ok:true, message:'OK' }; break;
      case 'syncSession':          result = syncSession_(body); break;

      /* PROFILE EDIT TOKEN */
      case 'startProfileEdit':     result = startProfileEdit_(body); break;
      case 'stopProfileEdit':      result = stopProfileEdit_(body); break;

      case 'getUsers':             result = getUsers_(body); break;
      case 'getUser':              result = getUser_(body); break;
      case 'saveUser':             result = saveUser_(body); break;
      case 'deleteUser':           result = deleteUser_(body); break;
      case 'getProfile':           result = getProfile_(body); break;
      case 'saveProfile':          result = saveProfile_(body); break;
      case 'uploadFoto':           result = uploadFoto_(body); break;
      case 'getNIPInfo':           result = getNIPInfo_(body); break;
      case 'getPegawai':           result = getPegawai_(body); break;
      case 'rebuildMasterPegawai': result = rebuildMasterPegawai_(body); break;
      case 'getMasterSources':     result = getMasterSources_(body); break;
      case 'getMasterRows':        result = getMasterRows_(body); break;
      case 'getMasterJudul':       result = getMasterJudul_(body); break;
      case 'getAllMasterJudul':    result = getAllMasterJudul_(body); break;
      case 'saveMasterJudul':      result = saveMasterJudul_(body); break;
      case 'updateMasterJudul':    result = updateMasterJudul_(body); break;
      case 'deleteMasterJudul':    result = deleteMasterJudul_(body); break;
      case 'getMenuUtama':         result = getMenuUtama_(body); break;
      case 'saveMenuUtama':        result = saveMenuUtama_(body); break;
      case 'getMenu':              result = getMenu_(body); break;
      case 'addMenu':              result = addMenu_(body); break;
      case 'updateMenu':           result = updateMenu_(body); break;
      case 'deleteMenu':           result = deleteMenu_(body); break;
      case 'moveMenu':             result = moveMenu_(body); break;
      case 'getAplikasi':          result = getAplikasi_(body); break;
      case 'addAplikasi':          result = addAplikasi_(body); break;
      case 'updateAplikasi':       result = updateAplikasi_(body); break;
      case 'deleteAplikasi':       result = deleteAplikasi_(body); break;
      case 'moveAplikasi':         result = moveAplikasi_(body); break;
      case 'getMasterInstansi':    result = { ok:true, data: readObjects_('MASTER_INSTANSI') }; break;
      case 'getMasterJabatan':     result = { ok:true, data: readObjects_('MASTER_JABATAN') }; break;
      case 'getMasterPangkat':     result = { ok:true, data: readObjects_('MASTER_PANGKAT') }; break;
      case 'getMasterWilayah':     result = { ok:true, data: readObjects_('MASTER_WILAYAH') }; break;
      case 'getMasterKasus':       result = { ok:true, data: readObjects_('MASTER_KASUS') }; break;
      case 'getMasterKategori':    result = { ok:true, data: readObjects_('MASTER_KATEGORI') }; break;
      case 'getBrand':             result = getBrand_(body); break;
      case 'getThemes':            result = getThemes_(); break;
      case 'addTheme':             result = addTheme_(body); break;
      case 'setActiveTheme':       result = setActiveTheme_(body); break;
      case 'saveBrand':            result = saveBrand_(body); break;
      case 'saveLoginSettings':    result = saveLoginSettings_(body); break;
      case 'uploadIcon':           result = uploadIcon_(body); break;
      case 'formList':             result = formList_(body); break;
      case 'formGet':              result = formGet_(body); break;
      case 'formCreate':           result = formCreate_(body); break;
      case 'formUpdate':           result = formUpdate_(body); break;
      case 'formDelete':           result = formDelete_(body); break;
      case 'formPublish':          result = formPublish_(body); break;
      case 'formUploadThumb':      result = formUploadThumb_(body); break;
      case 'formResolveLink':      result = formResolveLink_(body); break;
      case 'formSetLink':          result = formSetLink_(body); break;
      case 'submissionList':       result = submissionList_(body); break;
      case 'submissionGet':        result = submissionGet_(body); break;
      case 'submissionAdd':        result = submissionAdd_(body); break;
      case 'submissionUpdate':     result = submissionUpdate_(body); break;
      case 'submissionDelete':     result = submissionDelete_(body); break;
      case 'submissionVerify':     result = submissionVerify_(body); break;
      case 'getLeaderboard':       result = getLeaderboard_(body); break;
      case 'getPointHistory':      result = getPointHistory_(body); break;
      case 'logList':              result = logList_(body); break;
      default:
        result = { ok:false, error:'Action tidak dikenal: ' + action };
    }
    result.warnings = warnings;
    return jsonOut_(result);
  } catch (err) {
    return jsonOut_({ ok:false, error: err.message || String(err) });
  }
}

function doGet(e) {
  return jsonOut_({ ok:true, message:'Backend Senapelan SupperApp v1 aktif' });
}