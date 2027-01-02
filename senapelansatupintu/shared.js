/* ============================================================
   SHARED JS — Senapelan SuperApp Beta Version
   ============================================================ */
const API_URL = 'https://script.google.com/macros/s/AKfycbyqdRt-CYLIJqYv6IMLbvdmCDPnV3uh_w8yf5LR0KvTpjWPMP0aZ83qNBIxENKg3WF4RQ/exec';

/* ===== SESSION ===== */
const Session = (function(){
  const KEY = 'app_session_v1';
  const FIELDS = ['nama_user','username','email','role','id_user',
    'jabatan','kategori','wilayah','no_hp','foto_profil','instansi'];
  function _read(){
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || !o.data || !o.data.username) return null;
      if (o.mode === 'short' && o.expiresAt && Date.now() > o.expiresAt) {
        localStorage.removeItem(KEY); return null;
      }
      return o;
    } catch(_) { return null; }
  }
  function _write(o){ try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(_){} }
  return {
    set(data, mode){
      mode = (mode === 'long') ? 'long' : 'short';
      const clean = {};
      FIELDS.forEach(k => clean[k] = (data && data[k] != null) ? String(data[k]) : '');
      _write({ data: clean, mode,
        expiresAt: mode === 'short' ? Date.now() + 3600000 : null,
        createdAt: Date.now() });
    },
    get(f){ const s = _read(); return s ? (s.data[f] != null ? s.data[f] : null) : null; },
    all(){ const s = _read(); return s ? Object.assign({}, s.data) : null; },
    mode(){ const s = _read(); return s ? s.mode : null; },
    setField(f, v){ const s = _read(); if (!s) return false; s.data[f] = (v == null ? '' : String(v)); _write(s); return true; },
    patch(p){ const s = _read(); if (!s) return; Object.keys(p || {}).forEach(k => { s.data[k] = String(p[k] == null ? '' : p[k]); }); _write(s); },
    touch(){ const s = _read(); if (!s) return false; if (s.mode === 'short') { s.expiresAt = Date.now() + 3600000; _write(s); } return true; },
    remaining(){ const s = _read(); if (!s || s.mode !== 'short' || !s.expiresAt) return 0; return Math.max(0, s.expiresAt - Date.now()); },
    clear(){ localStorage.removeItem(KEY); }
  };
})();

/* ===== API ===== */
async function api(payload){
  const res = await fetch(API_URL, {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); }
  catch(_) { throw new Error('Respon bukan JSON: ' + text.slice(0, 120)); }
  if (json.ok === false || json.success === false) {
    throw new Error(json.error || json.message || 'Gagal');
  }
  if (Array.isArray(json.warnings) && json.warnings.length) {
    showWarnings(json.warnings);
  }
  return json;
}

/* ===== UTIL ===== */
function $(id){ return document.getElementById(id); }
function esc(v){
  return (v == null ? '' : v.toString())
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
function driveImg(url, size){
  if (!url) return '';
  const s = size || 800;
  if (/drive\.google\.com\/thumbnail/.test(url)) return url;
  let m = url.match(/[?&]id=([^&]+)/) || url.match(/\/d\/([^/]+)/);
  if (m && m[1]) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + s;
  return url;
}
function fmtTime(s){
  if (!s) return '—';
  try {
    const d = new Date(String(s).replace(' ', 'T'));
    if (isNaN(d.getTime())) return s;
    return d.toLocaleString('id-ID', {
      day:'2-digit', month:'short', year:'numeric',
      hour:'2-digit', minute:'2-digit', timeZone:'Asia/Jakarta'
    }) + ' WIB';
  } catch(_) { return s; }
}
function initials(name){
  const s = (name || '?').trim();
  const p = s.split(/\s+/);
  return ((p[0] || '')[0] || '?') + ((p[1] || '')[0] || '');
}
function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }
function fileToDataUrl(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error('Gagal baca file'));
    r.onload = () => resolve(r.result);
    r.readAsDataURL(file);
  });
}

/* ===== TOAST ===== */
function toast(msg, type){
  let el = document.getElementById('__toast');
  if (!el) {
    el = document.createElement('div');
    el.id = '__toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  const icons = { success:'✓', error:'✕', info:'ℹ', warn:'⚠' };
  el.innerHTML = '<span class="ico">' + (icons[type] || 'ℹ') + '</span><span>' + esc(msg) + '</span>';
  el.className = 'toast ' + (type || 'info') + ' show';
  clearTimeout(el._t);
  el._t = setTimeout(() => el.className = 'toast ' + (type || 'info'), 3500);
}

/* ===== WARNINGS ===== */
function showWarnings(warnings){
  let banner = document.getElementById('__warningBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = '__warningBanner';
    banner.className = 'warning-banner';
    document.body.prepend(banner);
  }
  const hasError = warnings.some(w => w.level === 'error');
  banner.className = 'warning-banner ' + (hasError ? 'error' : 'warn');
  banner.innerHTML = '<span>⚠️</span><span>' + warnings.length + ' peringatan sistem. ' +
    '<a href="#" onclick="showWarningDetail();return false;">Lihat Detail</a></span>' +
    '<button class="close-x" onclick="this.parentNode.remove()" aria-label="Tutup">✕</button>';
  window.__lastWarnings = warnings;
}
function showWarningDetail(){
  const w = window.__lastWarnings || [];
  let html = '<div class="modal-bg show" id="__warningModal"><div class="modal modal-lg">' +
    '<div class="modal-head"><h3>⚠️ Detail Peringatan Sistem</h3>' +
    '<button class="close-x" onclick="document.getElementById(\'__warningModal\').remove()">✕</button></div>' +
    '<div class="modal-body">';
  if (!w.length) {
    html += '<p style="color:var(--muted);font-size:13px">Tidak ada peringatan.</p>';
  } else {
    html += '<div style="display:flex;flex-direction:column;gap:8px">';
    w.forEach(x => {
      const cls = x.level === 'error' ? 'err' : (x.level === 'info' ? 'info' : 'warn');
      html += '<div style="padding:10px 14px;border-radius:10px;background:var(--glass-2);border:1px solid var(--stroke);font-size:12.5px">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">' +
        '<span class="badge ' + cls + '">' + esc(x.code || x.level || 'INFO') + '</span>' +
        (x.sheet ? '<strong style="font-size:12px">' + esc(x.sheet) + '</strong>' : '') +
        '</div>' +
        '<div style="color:var(--text-2)">' + esc(x.detail || '') + '</div>' +
        '</div>';
    });
    html += '</div>';
  }
  html += '</div><div class="modal-foot">' +
    '<button class="btn btn-primary" onclick="document.getElementById(\'__warningModal\').remove()">Tutup</button>' +
    '</div></div></div>';
  const div = document.createElement('div');
  div.innerHTML = html;
  document.body.appendChild(div.firstChild);
}

/* ===== THEME ===== */
function initTheme(){
  const saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('themeBtn');
  if (btn) btn.textContent = saved === 'light' ? '🌙' : '☀️';
}
function toggleTheme(){
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  const btn = document.getElementById('themeBtn');
  if (btn) btn.textContent = next === 'light' ? '🌙' : '☀️';
}

/* ===== ROLE ===== */
function roleLevel(r){ return ({ 'Super Admin':3, 'Admin':2, 'User':1 })[String(r || '').trim()] || 0; }
function isSuperAdmin(){ return Session.get('role') === 'Super Admin'; }
function isAdmin(){ return roleLevel(Session.get('role')) >= 2; }
function isUser(){ return roleLevel(Session.get('role')) >= 1; }
function hasRole(role){ return roleLevel(Session.get('role')) >= roleLevel(role); }
function roleBadge(role){
  const r = String(role || '').trim();
  const cls = r === 'Super Admin' ? 'super' : (r === 'Admin' ? 'admin' : 'user');
  return '<span class="role-badge ' + cls + '">' + esc(r || 'User') + '</span>';
}

/* ===== GUARD + REDIRECT ===== */
function currentPathForRedirect(){
  try {
    const p = location.pathname + location.search;
    // Hindari redirect ke loginApp sendiri
    if (/loginApp\.html$/i.test(location.pathname)) return 'dashboard_senapelansatupintu.html';
    return p;
  } catch(_) { return 'dashboard_senapelansatupintu.html'; }
}

function guardSession(opts){
  opts = opts || {};
  const s = Session.all();
  if (!s || !s.username) {
    const here = currentPathForRedirect();
    location.replace('loginApp.html?redirect=' + encodeURIComponent(here));
    return false;
  }
  if (opts.roles && !opts.roles.some(r => roleLevel(s.role) >= roleLevel(r))) {
    document.body.innerHTML = '<div style="display:grid;place-items:center;min-height:100vh;padding:20px;font-family:sans-serif;text-align:center">' +
      '<div><h2>Akses Ditolak</h2><p style="color:#64748b">Halaman ini membutuhkan role: ' + esc(opts.roles.join(', ')) + '</p>' +
      '<a href="dashboard_senapelansatupintu.html" style="color:#6366f1;font-weight:700">Kembali ke Dashboard</a></div></div>';
    return false;
  }
  return true;
}

/**
 * safeReturnUrl — pastikan redirect hanya ke halaman same-origin (relatif),
 * bukan URL eksternal. Dipakai di loginApp.html setelah login sukses.
 */
function safeReturnUrl(raw){
  if (!raw) return '';
  try {
    const decoded = decodeURIComponent(raw);
    // Tolak URL absolut / protocol-relative / javascript:
    if (/^(https?:)?\/\//i.test(decoded)) return '';
    if (/^javascript:/i.test(decoded)) return '';
    // Hanya izinkan path relatif (diawali / atau nama file .html)
    if (decoded.startsWith('/')) return decoded;
    if (/^[a-zA-Z0-9_\-]+\.html(\?.*)?$/.test(decoded)) return decoded;
    return '';
  } catch(_) { return ''; }
}

/* ===== LOGOUT ===== */
function logout(){
  if (!confirm('Keluar dari aplikasi?')) return;
  Session.clear();
  try { sessionStorage.clear(); } catch(_) {}
  location.replace('loginApp.html');
}

/* ===== ENSURE CHECK ===== */
async function ensureCheck(){
  try { await api({ action:'ensureCheck' }); } catch(_) {}
}

/* ===== AUTO SYNC SESSION ===== */
async function autoSyncSession(){
  const u = Session.get('username');
  if (!u) return;
  if (Session.get('instansi')) return;
  try {
    const res = await api({ action:'syncSession', username: u });
    if (res.ok && res.data) Session.patch(res.data);
  } catch(_) {}
}

/* ===== GLOBAL THEME CSS + JS FROM SETTINGS ===== */
const GLOBAL_THEME_BASE = 'tema/';
function normalizeGlobalThemePath(path, ext) {
  const value = String(path || '').trim();
  const re = ext === 'css'
    ? /^tema\/[a-z0-9 _-]+\/[a-z0-9_-]+\.css$/i
    : /^tema\/[a-z0-9 _-]+\/[a-z0-9_-]+\.js$/i;
  if (!re.test(value)) throw new Error('Path aset tema tidak valid: ' + value);
  return value.split('/').map((part, i) => i === 0 ? part : encodeURIComponent(part)).join('/');
}
function loadThemeStylesheet(path) {
  return new Promise((resolve, reject) => {
    const next = document.createElement('link');
    next.rel = 'stylesheet';
    next.id = 'appGlobalThemeStylesheetPending';
    next.href = normalizeGlobalThemePath(path, 'css') + '?v=' + encodeURIComponent(String(Date.now()));
    next.onload = () => resolve(next);
    next.onerror = () => { next.remove(); reject(new Error('CSS tema gagal dimuat: ' + path)); };
    document.head.appendChild(next);
  });
}
function loadThemeScript(path) {
  return new Promise((resolve, reject) => {
    const next = document.createElement('script');
    next.id = 'appGlobalThemeScriptPending';
    next.src = normalizeGlobalThemePath(path, 'js') + '?v=' + encodeURIComponent(String(Date.now()));
    next.onload = () => resolve(next);
    next.onerror = () => { next.remove(); reject(new Error('JS tema gagal dimuat: ' + path)); };
    document.head.appendChild(next);
  });
}
async function applyRemoteThemeCss() {
  let oldCss = document.getElementById('appGlobalThemeStylesheet');
  let oldJs = document.getElementById('appGlobalThemeScript');
  let pendingCss = null, pendingJs = null;
  try {
    const res = await api({ action:'getBrand' });
    const data = res.data || {};
    const cssPath = String(data.THEME_CSS || '').trim();
    const jsPath = String(data.THEME_JS || '').trim();
    if (!cssPath || !jsPath) {
      // No active theme configured: retain shared.css/shared.js as the base design.
      return true;
    }
    const current = oldCss?.dataset?.themePath || '';
    const currentJs = oldJs?.dataset?.themePath || '';
    if (current === cssPath && currentJs === jsPath) return true;

    pendingCss = await loadThemeStylesheet(cssPath);
    pendingJs = await loadThemeScript(jsPath);
    pendingCss.id = 'appGlobalThemeStylesheet';
    pendingCss.dataset.themePath = cssPath;
    pendingJs.id = 'appGlobalThemeScript';
    pendingJs.dataset.themePath = jsPath;
    if (oldCss) oldCss.remove();
    if (oldJs) oldJs.remove();
    localStorage.setItem('senapelan_active_theme_v1', JSON.stringify({css:cssPath, js:jsPath}));
    return true;
  } catch(err) {
    if (pendingCss) pendingCss.remove();
    if (pendingJs) pendingJs.remove();
    document.getElementById('appGlobalThemeStylesheetPending')?.remove();
    document.getElementById('appGlobalThemeScriptPending')?.remove();
    console.warn('Tema global gagal dimuat; tema sebelumnya dipertahankan:', err.message);
    return false;
  }
}

/* ===== INIT GLOBAL ===== */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  applyRemoteThemeCss();
  setInterval(() => {
    if (Session.mode() === 'short' && !Session.touch()) {
      toast('Sesi berakhir. Silakan login ulang.', 'error');
      setTimeout(() => location.replace('loginApp.html'), 1200);
    }
  }, 30000);
  ['click','keydown','scroll','touchstart'].forEach(evt => {
    window.addEventListener(evt, () => { if (Session.mode() === 'short') Session.touch(); }, { passive:true });
  });
});