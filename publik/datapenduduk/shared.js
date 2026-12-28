/* =====================================================
   SHARED.JS — Data Penduduk 2027
   Semua fungsi lama dipertahankan + tambahan:
   - Sidebar toggle, right nav, bottom nav
   - Excel view (tabel group KK)
   - Filter analitik (server-side)
   - Cari dengan NO KK
   - FIX: uppercase via onblur (tidak ganggu HP)
   - FIX: tombol Manajemen Akun (ADMIN)
   - FIX: cari alamat Nominatim + reverse geocode
   - NEW: bulk apply (SUKU, KEKAYAAN, KESEHATAN,
          KEBERSIHAN, WARGA)
   - NEW: panduan langkah, counter anggota,
          badge belum disimpan, data tambahan collapsible
   - NEW: bukaPanduan(), bukaManajemenAkun()
   ===================================================== */

const URL_APP = 'https://script.google.com/macros/s/AKfycbxK8sUgvQZ5xHjLinCS4jF4NguAfmxLGI9z9pOuEaeJDOzjtn_2lejVMqc05QgJUS1w/exec';
const TOKEN_KEY = 'kk_token';
const PANDUAN_URL = 'panduan.html';

let MASTER = {}, KELURAHAN = [], ANGGOTA = [], EDIT_INDEX = -1;
let SELFIE_BASE64 = '', RUMAH_BASE64 = '';
let MAP = null, MARKER = null;
let MAP_SEBARAN = null, MAP_SEBARAN_FS = null, MARKERS_SEBARAN = [], MARKERS_SEBARAN_FS = [];
let HAPUS_TIPE = '', HAPUS_NOKK = '', HAPUS_NIK = '';
let AUTH = null;
let DAFTAR_GROUP = {};
let DAFTAR_MATCH_NIK = new Set();
let DAFTAR_MATCH_KK = new Set();
let DAFTAR_PAGE = 1, DAFTAR_PAGES = 1, DAFTAR_PAGESIZE = 10, DAFTAR_TOTALKK = 0, DAFTAR_TOTALANGGOTA = 0;
let FILTER_TIMER = null;
let STAT_DATA = null;
let STAT_CHART = null;
let PETA_DATA = null;
let DAFTAR_VIEW = 'card';
let BELUM_DISIMPAN = false;
let GEOCODE_CACHE = {};
let GEOCODE_TIMER = null;

/* === TOKEN & API === */
function getToken(){ return localStorage.getItem(TOKEN_KEY) || ''; }
function setToken(t){ if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }

async function apiGet(qs){
  const sep = qs.includes('?') ? '&' : '?';
  const res = await fetch(URL_APP + qs + sep + 'token=' + encodeURIComponent(getToken()));
  const j = await res.json();
  if (j && j.code === 'AUTH') { setToken(''); AUTH = null; location.reload(); }
  return j;
}
async function apiPost(body){
  body.token = getToken();
  const res = await fetch(URL_APP, {
    method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
    body: JSON.stringify(body)
  });
  const j = await res.json();
  if (j && j.code === 'AUTH') { setToken(''); AUTH = null; location.reload(); }
  return j;
}

/* === AUTH UI === */
function showLogin(){ document.getElementById('loginWrap').classList.add('show'); }
function hideLogin(){ document.getElementById('loginWrap').classList.remove('show'); }
function showNama(){ document.getElementById('namaWrap').classList.add('show'); }
function hideNama(){ document.getElementById('namaWrap').classList.remove('show'); }
function showApp(show){ document.getElementById('appWrap').style.display = show ? '' : 'none'; }

window.addEventListener('load', async () => {
  showApp(false);
  const t = getToken();
  if (!t) { showLogin(); return; }
  showLoading(true);
  try {
    const res = await fetch(URL_APP + '?action=me&token=' + encodeURIComponent(t));
    const j = await res.json();
    if (!j.ok) { setToken(''); showLogin(); showLoading(false); return; }
    AUTH = j.user;
    if (j.needName) { showNama(); showLoading(false); return; }
    await bootApp();
  } catch(e){ setToken(''); showLogin(); }
  showLoading(false);
});

async function doLogin(){
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;
  if (!username || !password) return toast('Username & password wajib','warn');
  showLoading(true);
  try {
    const res = await fetch(URL_APP, {
      method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify({ action:'login', username, password, ua: navigator.userAgent })
    });
    const j = await res.json();
    if (!j.ok) { toast(j.error||'Login gagal','err'); showLoading(false); return; }
    setToken(j.token);
    AUTH = j.user;
    hideLogin();
    if (j.needName) { showNama(); showLoading(false); return; }
    await bootApp();
  } catch(e){ toast('Koneksi gagal: '+e.message,'err'); }
  showLoading(false);
}

async function doSetNama(){
  const nama = document.getElementById('konfirmNama').value.trim().toUpperCase();
  if (!nama) return toast('Nama wajib diisi','warn');
  showLoading(true);
  try {
    const res = await fetch(URL_APP, {
      method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body: JSON.stringify({ action:'setnama', token:getToken(), nama })
    });
    const j = await res.json();
    if (!j.ok) { toast(j.error||'Gagal','err'); showLoading(false); return; }
    AUTH = j.user;
    hideNama();
    await bootApp();
  } catch(e){ toast('Koneksi gagal: '+e.message,'err'); }
  showLoading(false);
}

async function doLogout(){
  const t = getToken();
  if (t) {
    try {
      await fetch(URL_APP, {
        method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},
        body: JSON.stringify({action:'logout', token:t})
      });
    } catch(e){}
  }
  setToken(''); AUTH = null;
  location.reload();
}

async function bootApp(){
  showApp(true);
  document.getElementById('userInfo').style.display = '';
  document.getElementById('btnLogout').style.display = '';
  document.getElementById('userNama').textContent = AUTH.nama || AUTH.username;
  document.getElementById('userRole').textContent = '(' + AUTH.role + ')';
  document.getElementById('statusBadge').textContent = 'Memuat master...';

  // Tampilkan tombol Manajemen Akun hanya untuk ADMIN
  const btnMA = document.getElementById('btnManajemenAkun');
  if (btnMA) btnMA.style.display = (AUTH.role === 'ADMIN') ? '' : 'none';

  showLoading(true);
  try {
    const res = await fetch(URL_APP + '?action=init&token=' + encodeURIComponent(getToken()));
    const j = await res.json();
    if (!j.ok) {
      if (j.code === 'AUTH') { setToken(''); location.reload(); }
      setBadge('⚠ Gagal');
      showLoading(false);
      return;
    }
    MASTER = j.master||{}; KELURAHAN = j.kelurahan||[];
    isiSemuaDropdown();
    isiFilterAnalitikOptions();
    renderLegend();
    applyWilayahLock();
    setBadge('✅ Siap');
  } catch(e){ setBadge('⚠ Koneksi gagal'); toast('Gagal muat data','err'); }
  showLoading(false);

  initSidebarState();
  initMapInput();
  initMapSebaran();
  loadStatistik(false);
  loadPeta(false);
  loadDaftar(false, 1);
}

/* === NAVIGASI BARU === */
function bukaPanduan(){
  window.open(PANDUAN_URL, '_blank');
}
function bukaManajemenAkun(){
  window.open('buatakundapen2027.html', '_blank');
}

/* =====================================================
   SIDEBAR, RIGHT NAV, BOTTOM NAV
   ===================================================== */
function initSidebarState(){
  const sb = document.getElementById('sidebar');
  const tog = document.getElementById('sidebarToggle');
  const isMobile = window.matchMedia('(max-width:900px)').matches;
  if (isMobile) {
    sb.classList.add('collapsed');
    sb.classList.remove('open');
    sb.classList.add('pulse');
    tog.classList.add('show');
  } else {
    sb.classList.remove('collapsed');
    sb.classList.remove('pulse');
    tog.classList.remove('show');
  }
}

function openSidebar(){
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebarBackdrop');
  sb.classList.remove('collapsed');
  sb.classList.add('open');
  if (bd) bd.classList.add('show');
  sb.classList.remove('pulse');
}

function closeSidebar(){
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebarBackdrop');
  const isMobile = window.matchMedia('(max-width:900px)').matches;
  sb.classList.remove('open');
  if (isMobile) sb.classList.add('collapsed');
  if (bd) bd.classList.remove('show');
}

function toggleSidebar(){
  const sb = document.getElementById('sidebar');
  if (sb.classList.contains('collapsed') || !sb.classList.contains('open')) openSidebar();
  else closeSidebar();
}

function openInputData(){
  openSidebar();
  const p = document.getElementById('inputPanel');
  p.style.display = '';
  const el = document.getElementById('cardKK');
  if (el) setTimeout(()=>el.scrollIntoView({behavior:'smooth', block:'start'}), 100);
}

function navigateTo(id){
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior:'smooth', block:'start' });
  document.querySelectorAll('.rnav-btn, .bnav-btn').forEach(b=>b.classList.remove('active'));
}

/* =====================================================
   WILAYAH LOCK
   ===================================================== */
function applyWilayahLock(){
  const kelEl = document.getElementById('kelurahanDomisili');
  const rtEl  = document.getElementById('rt');
  const rwEl  = document.getElementById('rw');
  const info  = document.getElementById('wilayahLockInfo');
  if (!AUTH) return;

  if (AUTH.role === 'ADMIN') {
    info.style.display = 'none';
    kelEl.readOnly = false; rtEl.readOnly = false; rwEl.readOnly = false;
    return;
  }

  const w = AUTH.wilayah || [];
  if (!w.length) {
    info.style.display = '';
    info.textContent = '⚠ Anda belum diberi wilayah. Hubungi admin.';
    return;
  }

  if (w.length === 1) {
    const x = w[0];
    if (x.kelurahan !== '*') { kelEl.value = x.kelurahan; kelEl.readOnly = true; }
    if (x.rt !== '*') { rtEl.value = x.rt; rtEl.readOnly = true; }
    if (x.rw !== '*') { rwEl.value = x.rw; rwEl.readOnly = true; }
    info.style.display = '';
    info.textContent = 'Wilayah Anda: ' +
      (x.kelurahan==='*'?'SEMUA':x.kelurahan) + ' • RT ' +
      (x.rt==='*'?'SEMUA':x.rt) + ' • RW ' +
      (x.rw==='*'?'SEMUA':x.rw);
  } else {
    const kels = [...new Set(w.map(x => x.kelurahan))];
    if (!kels.includes('*')) {
      kelEl.value = kels[0];
      kelEl.readOnly = true;
      info.style.display = '';
      info.textContent = 'Wilayah Anda: ' + kels.join(', ');
      lockRtRwByKel(kels[0]);
    }
  }
}

function lockRtRwByKel(kel){
  const rtEl = document.getElementById('rt');
  const rwEl = document.getElementById('rw');
  const w = (AUTH.wilayah||[]).filter(x => x.kelurahan === kel || x.kelurahan === '*');
  if (!w.length) return;
  const allRt = w.some(x => x.rt === '*');
  const allRw = w.some(x => x.rw === '*');
  rtEl.readOnly = !allRt;
  rwEl.readOnly = !allRw;
  if (!allRt) { const rts = [...new Set(w.map(x=>x.rt))]; rtEl.value = rts[0]; }
  if (!allRw) { const rws = [...new Set(w.map(x=>x.rw))]; rwEl.value = rws[0]; }
}

function userBolehWilayahClient(kel, rt, rw){
  if (!AUTH) return false;
  if (AUTH.role === 'ADMIN') return true;
  kel = String(kel||'').toUpperCase();
  rt  = String(rt||'').toUpperCase();
  rw  = String(rw||'').toUpperCase();
  return (AUTH.wilayah||[]).some(w => {
    if (w.kelurahan !== '*' && w.kelurahan !== kel) return false;
    if (w.rt !== '*' && w.rt !== rt) return false;
    if (w.rw !== '*' && w.rw !== rw) return false;
    return true;
  });
}

/* === UTIL === */
function setBadge(t){ document.getElementById('statusBadge').textContent = t; }
function showLoading(s){ document.getElementById('loadingOverlay').classList.toggle('show', s); }
function toast(msg,type='ok'){
  const t=document.getElementById('toast');
  t.textContent=msg; t.className='toast show '+type;
  clearTimeout(t._tm); t._tm=setTimeout(()=>t.classList.remove('show'),3200);
}
function upper(el){ el.value = el.value.toUpperCase(); }
function escHtml(s){ return String(s||'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function fmtInt(n){ return Number(n||0).toLocaleString('id-ID'); }
function pct(a,b){ if (!b) return '0%'; return (a/b*100).toFixed(1).replace('.',',') + '%'; }

/* === UNSAVED BADGE === */
function tandaiBelumDisimpan(){
  BELUM_DISIMPAN = true;
  const b = document.getElementById('unsavedBadge');
  if (b) b.style.display = '';
}
function tandaiSudahDisimpan(){
  BELUM_DISIMPAN = false;
  const b = document.getElementById('unsavedBadge');
  if (b) b.style.display = 'none';
}

/* =====================================================
   ANALITIK KEPENDUDUKAN + FILTER
   ===================================================== */
const STAT_META = [
  { key:'AGAMA', label:'AGAMA' },
  { key:'PENDIDIKAN', label:'PENDIDIKAN' },
  { key:'UMUR', label:'UMUR' },
  { key:'STATUS_PERKAWINAN', label:'STATUS PERKAWINAN' },
  { key:'PEKERJAAN', label:'PEKERJAAN' },
  { key:'STATUS_WARGA', label:'STATUS WARGA' },
  { key:'KEKAYAAN', label:'KEKAYAAN' },
  { key:'KESEHATAN', label:'KESEHATAN' },
  { key:'KEBERSIHAN', label:'KEBERSIHAN' },
  { key:'WARGA_NEGARA', label:'WARGA NEGARA' },
  { key:'SUKU', label:'SUKU' },
  { key:'JENIS_PENYAKIT', label:'JENIS PENYAKIT' },
  { key:'STATUS_HUBUNGAN', label:'STATUS HUBUNGAN KELUARGA' }
];

const STAT_ICONS = {
  AGAMA:'🕌', PENDIDIKAN:'🎓', UMUR:'🎂', STATUS_PERKAWINAN:'💍',
  PEKERJAAN:'💼', STATUS_WARGA:'🏠', KEKAYAAN:'💰', KESEHATAN:'🏥',
  KEBERSIHAN:'🧹', WARGA_NEGARA:'🇮🇩', SUKU:'🌏',
  JENIS_PENYAKIT:'🩺', STATUS_HUBUNGAN:'👨‍👩‍👧‍👦'
};

function isiFilterAnalitikOptions(){
  function isi(id, kat, allLabel){
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = '<option value="">' + (allLabel || 'SEMUA') + '</option>';
    (MASTER[kat]||[]).forEach(o => {
      const op = document.createElement('option');
      op.value = o.nilai; op.textContent = o.nilai;
      el.appendChild(op);
    });
  }
  isi('statAgama',      'AGAMA',        'SEMUA AGAMA');
  isi('statPendidikan', 'PENDIDIKAN',   'SEMUA PENDIDIKAN');
  isi('statPerkawinan', 'STATUS PERKAWINAN', 'SEMUA STATUS');
  isi('statPekerjaan',  'JENIS PEKERJAAN',   'SEMUA PEKERJAAN');
  isi('statWarga',      'STATUS WARGA',      'SEMUA STATUS WARGA');
  isi('statKekayaan',   'STATUS KEKAYAAN',   'SEMUA KEKAYAAN');
  isi('statKesehatan',  'STATUS KESEHATAN',  'SEMUA KESEHATAN');
  isi('statKebersihan', 'STATUS KEBERSIHAN', 'SEMUA KEBERSIHAN');
  isi('statWargaNegara','KEWARGANEGARAAN',   'SEMUA WN');
  isi('statSuku',       'SUKU',              'SEMUA SUKU');
  isi('statPenyakit',   'JENIS PENYAKIT',    'SEMUA PENYAKIT');
  isi('statHubungan',   'STATUS HUBUNGAN',   'SEMUA HUBUNGAN');

  const umurEl = document.getElementById('statUmur');
  if (umurEl) {
    umurEl.innerHTML = '<option value="">SEMUA UMUR</option>';
    for (let lo = 0; lo < 150; lo += 5) {
      const hi = lo + 4;
      const op = document.createElement('option');
      op.value = lo + '-' + hi; op.textContent = lo + '-' + hi + ' TH';
      umurEl.appendChild(op);
    }
    const op2 = document.createElement('option'); op2.value='150+'; op2.textContent='150+ TH'; umurEl.appendChild(op2);
    const op3 = document.createElement('option'); op3.value='TIDAK DIISI'; op3.textContent='TIDAK DIISI'; umurEl.appendChild(op3);
  }
}

function getFilterAnalitikParams(){
  const params = [];
  const add = (key, id) => {
    const el = document.getElementById(id);
    if (el && el.value && el.value.trim() !== '') params.push(key + '=' + encodeURIComponent(el.value.trim()));
  };
  add('kelurahan', 'statKel');
  add('rt', 'statRt');
  add('rw', 'statRw');
  add('agama', 'statAgama');
  add('pendidikan', 'statPendidikan');
  add('umur', 'statUmur');
  add('status_perkawinan', 'statPerkawinan');
  add('pekerjaan', 'statPekerjaan');
  add('status_warga', 'statWarga');
  add('kekayaan', 'statKekayaan');
  add('kesehatan', 'statKesehatan');
  add('kebersihan', 'statKebersihan');
  add('warga_negara', 'statWargaNegara');
  add('suku', 'statSuku');
  add('jenis_penyakit', 'statPenyakit');
  add('status_hubungan', 'statHubungan');
  return params.join('&');
}

function applyFilterAnalitik(){
  loadStatistik(true);
}

function resetFilterAnalitik(){
  ['statKel','statRt','statRw','statUmur'].forEach(id=>{
    const el = document.getElementById(id); if (el) el.value = '';
  });
  ['statAgama','statPendidikan','statPerkawinan','statPekerjaan','statWarga',
   'statKekayaan','statKesehatan','statKebersihan','statWargaNegara',
   'statSuku','statPenyakit','statHubungan'].forEach(id=>{
    const el = document.getElementById(id); if (el) el.value = '';
  });
  loadStatistik(true);
}

async function loadStatistik(showOverlay){
  if (showOverlay) showLoading(true);
  try {
    const qs = '?action=statistik' + (getFilterAnalitikParams() ? '&' + getFilterAnalitikParams() : '');
    const j = await apiGet(qs);
    if (!j.ok) { toast('Gagal muat statistik: '+j.error,'err'); if (showOverlay) showLoading(false); return; }
    STAT_DATA = j;
    renderStatistik();
    updateFilterNote();
  } catch(e){ toast('Gagal statistik: '+e.message,'err'); }
  if (showOverlay) showLoading(false);
}

function updateFilterNote(){
  const p = getFilterAnalitikParams();
  const note = document.getElementById('filterActiveNote');
  if (!note) return;
  if (p) {
    note.textContent = '🔎 Filter aktif — menampilkan data sesuai filter yang dipilih saja.';
    note.classList.add('show');
  } else {
    note.classList.remove('show');
    note.textContent = '';
  }
}

function renderStatistik(){
  if (!STAT_DATA) return;
  const r = STAT_DATA.ringkasan || {};
  const total = r.totalJiwa || 0;
  const L = r.totalL || 0, P = r.totalP || 0;
  const rasio = (P && L) ? (P / L).toFixed(2).replace('.',',') : '-';

  document.getElementById('summaryGrid').innerHTML = `
    <div class="sum-box">
      <div class="sum-label">Total Jiwa</div>
      <div class="sum-val">${fmtInt(total)}</div>
      <div class="sum-sub">Seluruh penduduk terdaftar di wilayah Anda</div>
    </div>
    <div class="sum-box">
      <div class="sum-label">Total KK</div>
      <div class="sum-val">${fmtInt(r.totalKK||0)}</div>
      <div class="sum-sub">Nomor KK unik</div>
    </div>
    <div class="sum-box">
      <div class="sum-label">Kepala Keluarga</div>
      <div class="sum-val">${fmtInt(r.totalKepala||0)}</div>
      <div class="sum-sub">Berstatus KEPALA KELUARGA</div>
    </div>
    <div class="sum-box">
      <div class="sum-label">Laki-laki</div>
      <div class="sum-val">${fmtInt(L)}</div>
      <div class="sum-sub">${pct(L,total)} dari total jiwa</div>
    </div>
    <div class="sum-box">
      <div class="sum-label">Perempuan</div>
      <div class="sum-val">${fmtInt(P)}</div>
      <div class="sum-sub">${pct(P,total)} dari total jiwa</div>
    </div>
    <div class="sum-box">
      <div class="sum-label">Rasio L : P</div>
      <div class="sum-val">1 : ${rasio}</div>
      <div class="sum-sub">${fmtInt(L)} L • ${fmtInt(P)} P</div>
    </div>
  `;

  const kat = STAT_DATA.kategori || {};
  document.getElementById('analitikGrid').innerHTML = STAT_META.map(m => {
    const list = kat[m.key] || [];
    const jumlahKategori = list.length;
    const totalKat = list.reduce((s,x)=>s+(x.Total||0),0);
    const top = list.slice(0,4);
    const rows = top.length
      ? top.map(x => `
          <div class="stat-row">
            <span class="stat-row-name" title="${escHtml(x.nilai)}">${escHtml(x.nilai)}</span>
            <span class="stat-row-val">
              <span class="vL">L ${fmtInt(x.L)}</span><span class="stat-sep">·</span><span class="vP">P ${fmtInt(x.P)}</span><span class="stat-sep">·</span><span class="vT">${fmtInt(x.Total)}</span>
            </span>
          </div>`).join('')
      : `<div class="stat-row"><span class="stat-row-name">Belum ada data</span></div>`;

    return `
      <div class="stat-card" onclick="openStatModal('${m.key}')">
        <div class="stat-head">
          <div style="min-width:0">
            <div class="stat-title-row">
              <span class="stat-ico">${STAT_ICONS[m.key]||'📌'}</span>
              <span class="stat-title">${m.label}</span>
            </div>
            <div class="stat-meta">${fmtInt(totalKat)} Jiwa • ${jumlahKategori} Kategori</div>
          </div>
          <span class="stat-pill">${jumlahKategori} Kategori</span>
        </div>
        <div class="stat-top">${rows}</div>
        ${list.length > 4 ? `<div class="stat-foot">+${list.length-4} kategori lainnya • klik untuk lihat semua</div>` : `<div class="stat-foot">Klik untuk lihat detail</div>`}
      </div>
    `;
  }).join('');
}

function openStatModal(key){
  if (!STAT_DATA) return;
  const meta = STAT_META.find(m => m.key === key);
  const list = (STAT_DATA.kategori || {})[key] || [];
  const total = list.reduce((s,x)=>s+(x.Total||0),0);

  document.getElementById('statTitle').textContent = (meta?meta.label:key) + ' — ' + fmtInt(total) + ' Jiwa • ' + list.length + ' Kategori';

  const tableHtml = `
    <table class="tbl">
      <thead>
        <tr>
          <th>KATEGORI</th>
          <th class="num">LAKI-LAKI</th>
          <th class="num">PEREMPUAN</th>
          <th class="num">TOTAL</th>
          <th class="num">%</th>
        </tr>
      </thead>
      <tbody>
        ${list.map(x => `
          <tr>
            <td>${escHtml(x.nilai)}</td>
            <td class="num">${fmtInt(x.L)}</td>
            <td class="num">${fmtInt(x.P)}</td>
            <td class="num"><b>${fmtInt(x.Total)}</b></td>
            <td class="num">${pct(x.Total, total)}</td>
          </tr>`).join('') || `<tr><td colspan="5" style="text-align:center;color:var(--muted)">Belum ada data</td></tr>`}
        <tr>
          <td><b>TOTAL</b></td>
          <td class="num"><b>${fmtInt(list.reduce((s,x)=>s+(x.L||0),0))}</b></td>
          <td class="num"><b>${fmtInt(list.reduce((s,x)=>s+(x.P||0),0))}</b></td>
          <td class="num"><b>${fmtInt(total)}</b></td>
          <td class="num"><b>100%</b></td>
        </tr>
      </tbody>
    </table>
  `;
  document.getElementById('statTableWrap').innerHTML = tableHtml;

  const wrap = document.getElementById('chartWrap');
  if (typeof Chart === 'undefined') {
    wrap.style.display = 'none';
  } else {
    wrap.style.display = '';
    if (STAT_CHART) { STAT_CHART.destroy(); STAT_CHART = null; }
    const labels = list.map(x => x.nilai);
    const ctx = document.getElementById('statChart').getContext('2d');
    STAT_CHART = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label:'Laki-laki', data:list.map(x=>x.L), backgroundColor:'rgba(91,140,255,.75)' },
          { label:'Perempuan', data:list.map(x=>x.P), backgroundColor:'rgba(255,143,179,.75)' }
        ]
      },
      options: {
        indexAxis: labels.length > 8 ? 'y' : 'x',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color:'#eaf0ff' } } },
        scales: {
          x: { stacked:true, ticks:{ color:'#9fb0d0' }, grid:{ color:'rgba(255,255,255,.06)' } },
          y: { stacked:true, ticks:{ color:'#9fb0d0' }, grid:{ color:'rgba(255,255,255,.06)' } }
        }
      }
    });
  }

  document.getElementById('modalStat').classList.add('show');
}
function closeStatModal(){
  document.getElementById('modalStat').classList.remove('show');
  if (STAT_CHART) { STAT_CHART.destroy(); STAT_CHART = null; }
}

/* =====================================================
   PETA SEBARAN
   ===================================================== */
function initMapSebaran(){
  if (MAP_SEBARAN) return;
  MAP_SEBARAN = L.map('map').setView([0.5071, 101.4478], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap' }).addTo(MAP_SEBARAN);
}

async function loadPeta(showOverlay){
  if (showOverlay) showLoading(true);
  try {
    const j = await apiGet('?action=peta');
    if (!j.ok) { toast('Gagal muat peta: '+j.error,'err'); if (showOverlay) showLoading(false); return; }
    PETA_DATA = j;
    renderPeta();
    document.getElementById('petaInfo').textContent = 'Terpetakan ' + (j.totalTitik||0) + ' titik rumah warga (1 titik = 1 KK).';
  } catch(e){ toast('Gagal peta: '+e.message,'err'); }
  if (showOverlay) showLoading(false);
}

function renderPeta(){
  if (!MAP_SEBARAN || !PETA_DATA) return;
  MARKERS_SEBARAN.forEach(m => MAP_SEBARAN.removeLayer(m));
  MARKERS_SEBARAN = [];

  const c = PETA_DATA.center || { lat:0.5071, lng:101.4478, zoom:12 };
  MAP_SEBARAN.setView([c.lat, c.lng], c.zoom || 12);

  (PETA_DATA.titik || []).forEach(t => {
    const cls = markerClass(t.kasus);
    const icon = L.divIcon({
      className: '',
      html: `<div class="marker-pin ${cls.cls} ${cls.pulse?'':'no-pulse'}"></div>`,
      iconSize: [16,16],
      iconAnchor: [8,8]
    });
    const mk = L.marker([t.lat, t.lng], { icon }).addTo(MAP_SEBARAN);
    mk.bindPopup(buildPopup(t));
    MARKERS_SEBARAN.push(mk);
  });
}

function markerClass(kasus){
  const arr = kasus || [];
  if (arr.includes('miskin')) return { cls:'miskin', pulse:true };
  if (arr.includes('menular')) return { cls:'menular', pulse:true };
  if (arr.includes('lps')) return { cls:'lps', pulse:true };
  return { cls:'', pulse:false };
}

function buildPopup(t){
  const kasusText = (t.kasus||[]).map(k => ({miskin:'Miskin/Tidak Mampu', menular:'Penyakit Menular', lps:'Peserta LPS'}[k] || k)).join(', ');
  return `
    <div style="min-width:200px">
      <b>${escHtml(t.nama||'-')}</b><br>
      KK ${escHtml(t.nokk||'-')}<br>
      ${escHtml(t.alamat||'')}<br>
      ${escHtml(t.kelurahan||'')} • RT ${escHtml(t.rt||'-')} / RW ${escHtml(t.rw||'-')}<br>
      ${t.jumlahAnggota} anggota<br>
      ${kasusText ? `<span style="color:#b00"><b>Kasus:</b> ${escHtml(kasusText)}</span><br>` : ''}
      <button class="popup-btn" onclick="openKeluargaModal('${escHtml(t.nokk)}')">Lihat Keluarga</button>
    </div>
  `;
}

function openPetaFullscreen(){
  document.getElementById('modalPetaFS').classList.add('show');
  setTimeout(() => {
    if (!MAP_SEBARAN_FS) {
      MAP_SEBARAN_FS = L.map('mapFS').setView([0.5071, 101.4478], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap' }).addTo(MAP_SEBARAN_FS);
    }
    MAP_SEBARAN_FS.invalidateSize();
    if (PETA_DATA) {
      MARKERS_SEBARAN_FS.forEach(m => MAP_SEBARAN_FS.removeLayer(m));
      MARKERS_SEBARAN_FS = [];
      const c = PETA_DATA.center || { lat:0.5071, lng:101.4478, zoom:12 };
      MAP_SEBARAN_FS.setView([c.lat, c.lng], c.zoom || 12);
      (PETA_DATA.titik || []).forEach(t => {
        const cls = markerClass(t.kasus);
        const icon = L.divIcon({
          className: '',
          html: `<div class="marker-pin ${cls.cls} ${cls.pulse?'':'no-pulse'}"></div>`,
          iconSize: [16,16],
          iconAnchor: [8,8]
        });
        const mk = L.marker([t.lat, t.lng], { icon }).addTo(MAP_SEBARAN_FS);
        mk.bindPopup(buildPopup(t));
        MARKERS_SEBARAN_FS.push(mk);
      });
    }
  }, 150);
}
function closePetaFullscreen(){
  document.getElementById('modalPetaFS').classList.remove('show');
}

/* =====================================================
   LIHAT KELUARGA (modal read-only)
   ===================================================== */
function openKeluargaModal(nokk){
  const arr = DAFTAR_GROUP[String(nokk)];
  if (!arr || !arr.length) {
    toast('Memuat detail keluarga...','ok');
    apiGet('?action=list&nokk=' + encodeURIComponent(nokk)).then(j => {
      if (j.ok && j.data && j.data.length) {
        renderKeluargaModal(j.data);
        document.getElementById('modalKeluarga').classList.add('show');
      } else toast('Data keluarga tidak ditemukan','warn');
    });
    return;
  }
  renderKeluargaModal(arr);
  document.getElementById('modalKeluarga').classList.add('show');
}

function renderKeluargaModal(arr){
  if (!arr || !arr.length) return;
  const urut = arr.slice().sort((a,b) => {
    const p={'KEPALA KELUARGA':1,'ISTERI':2,'ANAK':3,'ORANG TUA':4,'CUCU':5,'FAMILI LAIN':6,'PEMBANTU':7};
    return (p[String(a['STATUS HUBUNGAN DALAM KELUARGA']).toUpperCase()]||99) - (p[String(b['STATUS HUBUNGAN DALAM KELUARGA']).toUpperCase()]||99);
  });
  const kepala = urut.find(a => String(a['STATUS HUBUNGAN DALAM KELUARGA']).toUpperCase() === 'KEPALA KELUARGA') || urut[0];
  const nokk = String(kepala['NOMOR KK']||'');
  const kel = kepala['KELURAHAN DOMISILI'] || '';
  const rt  = String(kepala['RT']||'').replace(/^'/,'');
  const rw  = String(kepala['RW']||'').replace(/^'/,'');
  const alamat = kepala['ALAMAT'] || '';
  const kecamatan = kepala['KECAMATAN'] || '';
  const kota = kepala['KABUPATEN/KOTA'] || '';
  const fotoRumah = (urut.find(a => a['FOTO RUMAH URL'])?.['FOTO RUMAH URL']) || '';

  const membersHtml = urut.map(a => {
    const badge = renderBadgesFromRow(a);
    const foto = a['FOTO SELFIE URL']
      ? `<img class="fam-photo" src="${escHtml(a['FOTO SELFIE URL'])}" alt="foto">`
      : `<div class="fam-photo" style="display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:11px">Tidak ada foto</div>`;
    return `
      <div class="fam-member">
        ${foto}
        <div style="flex:1;min-width:0">
          <div class="member-name">${escHtml(a['NAMA LENGKAP']||'-')}</div>
          <div class="member-meta">
            ${escHtml(a['STATUS HUBUNGAN DALAM KELUARGA']||'-')} • NIK ${escHtml(a['NIK']||'-')}<br>
            ${escHtml(a['JENIS KELAMIN']||'-')} • ${escHtml(a['TEMPAT LAHIR']||'-')} • ${escHtml(a['TANGGAL LAHIR']||'-')}
          </div>
          ${badge ? `<div class="badge-row">${badge}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('keluargaContent').innerHTML = `
    <div class="fam-head">
      <div style="min-width:0">
        <div class="fam-title">${escHtml(kepala['NAMA LENGKAP']||'-')}</div>
        <div class="fam-sub">
          No. KK ${escHtml(nokk)} • ${urut.length} anggota<br>
          ${escHtml(alamat)}<br>
          ${escHtml(kel)} • RT ${escHtml(rt||'-')} / RW ${escHtml(rw||'-')} • ${escHtml(kecamatan)} • ${escHtml(kota)}
        </div>
      </div>
    </div>
    <div class="fam-members">${membersHtml}</div>
    <div class="rumah-box">
      <h4>🏠 Foto Rumah</h4>
      ${fotoRumah
        ? `<img class="fam-photo big" src="${escHtml(fotoRumah)}" alt="foto rumah">`
        : `<div class="empty-state">Belum ada foto rumah untuk keluarga ini.</div>`}
    </div>
  `;
}
function closeKeluargaModal(){
  document.getElementById('modalKeluarga').classList.remove('show');
}

/* =====================================================
   DAFTAR DATA (CARD VIEW + EXCEL VIEW)
   ===================================================== */
function debounceFilter(){
  clearTimeout(FILTER_TIMER);
  FILTER_TIMER = setTimeout(() => loadDaftar(false, 1), 400);
}

function resetFilter(){
  document.getElementById('fNama').value = '';
  document.getElementById('fRt').value = '';
  document.getElementById('fRw').value = '';
  document.getElementById('fKel').value = '';
  loadDaftar(true, 1);
}

async function loadDaftar(showOverlay, page){
  if (page) DAFTAR_PAGE = page;
  const nama = document.getElementById('fNama').value.trim().toUpperCase();
  const rt   = document.getElementById('fRt').value.trim();
  const rw   = document.getElementById('fRw').value.trim();
  const kel  = document.getElementById('fKel').value.trim().toUpperCase();

  const params = [];
  if (nama) params.push('nama=' + encodeURIComponent(nama));
  if (rt)   params.push('rt=' + encodeURIComponent(rt));
  if (rw)   params.push('rw=' + encodeURIComponent(rw));
  if (kel)  params.push('kelurahan=' + encodeURIComponent(kel));
  params.push('page=' + encodeURIComponent(DAFTAR_PAGE));
  params.push('pageSize=' + encodeURIComponent(DAFTAR_PAGESIZE));

  if (showOverlay) showLoading(true);
  try {
    const j = await apiGet('?action=daftar&' + params.join('&'));
    if (!j.ok) { toast('Gagal muat daftar: ' + j.error, 'err'); if (showOverlay) showLoading(false); return; }
    DAFTAR_GROUP = j.group || {};
    DAFTAR_MATCH_NIK = new Set(j.matchedNIK || []);
    DAFTAR_MATCH_KK  = new Set(j.matchedKK || []);
    DAFTAR_PAGE = j.page || 1;
    DAFTAR_PAGES = j.totalPages || 1;
    DAFTAR_TOTALKK = j.totalKK || 0;
    DAFTAR_TOTALANGGOTA = j.totalAnggota || 0;
    renderDaftar();
  } catch(e){ toast('Koneksi gagal: ' + e.message, 'err'); }
  if (showOverlay) showLoading(false);
}

function switchDaftarView(view){
  DAFTAR_VIEW = view;
  document.getElementById('tabCard').classList.toggle('active', view==='card');
  document.getElementById('tabExcel').classList.toggle('active', view==='excel');
  document.getElementById('daftarList').style.display = view==='card' ? '' : 'none';
  document.getElementById('daftarExcel').style.display = view==='excel' ? '' : 'none';
  renderDaftar();
}

function renderDaftar(){
  const info = document.getElementById('daftarInfo');
  const pager = document.getElementById('daftarPager');
  const keys = Object.keys(DAFTAR_GROUP).sort();

  if (!keys.length){
    info.textContent = '';
    document.getElementById('daftarList').innerHTML = '<div class="empty-state">Belum ada data keluarga sesuai filter.</div>';
    document.getElementById('daftarExcel').innerHTML = '<div class="empty-state">Belum ada data keluarga sesuai filter.</div>';
    pager.innerHTML = '';
    return;
  }

  const startIdx = (DAFTAR_PAGE - 1) * DAFTAR_PAGESIZE + 1;
  const endIdx = startIdx + keys.length - 1;
  info.textContent = `Menampilkan ${startIdx}–${endIdx} dari ${DAFTAR_TOTALKK} KK • ${DAFTAR_TOTALANGGOTA} anggota di halaman ini`;

  if (DAFTAR_VIEW === 'excel') {
    renderDaftarExcel(keys);
  } else {
    renderDaftarCard(keys);
  }

  const prevDisabled = DAFTAR_PAGE <= 1 ? 'disabled' : '';
  const nextDisabled = DAFTAR_PAGE >= DAFTAR_PAGES ? 'disabled' : '';
  pager.innerHTML = `
    <button class="btn sm ghost" ${prevDisabled} onclick="loadDaftar(false, ${DAFTAR_PAGE-1})">‹ Prev</button>
    <span class="pager-info">Halaman ${DAFTAR_PAGE} / ${DAFTAR_PAGES}</span>
    <button class="btn sm ghost" ${nextDisabled} onclick="loadDaftar(false, ${DAFTAR_PAGE+1})">Next ›</button>
  `;
}

/* ---- CARD VIEW ---- */
function renderDaftarCard(keys){
  const el = document.getElementById('daftarList');
  el.innerHTML = keys.map(nokk => {
    const arr = DAFTAR_GROUP[nokk];
    const kepala = arr.find(a => String(a['STATUS HUBUNGAN DALAM KELUARGA']).toUpperCase() === 'KEPALA KELUARGA') || arr[0] || {};
    const isKKMatch = DAFTAR_MATCH_KK.has(String(nokk));

    const alamatParts = [];
    if (arr[0]['ALAMAT']) alamatParts.push(escHtml(arr[0]['ALAMAT']));
    const kel = arr[0]['KELURAHAN DOMISILI'] || '';
    const rt  = String(arr[0]['RT']||'').replace(/^'/,'');
    const rw  = String(arr[0]['RW']||'').replace(/^'/,'');
    if (kel) alamatParts.push(escHtml(kel));
    if (rt || rw) alamatParts.push('RT ' + escHtml(rt || '-') + ' / RW ' + escHtml(rw || '-'));

    const membersHtml = arr.map(a => {
      const nik = String(a['NIK']||'');
      const matched = DAFTAR_MATCH_NIK.has(nik);
      const badgeHtml = renderBadgesFromRow(a);
      const foto = a['FOTO SELFIE URL'] ? `<img class="avatar" src="${escHtml(a['FOTO SELFIE URL'])}">` : `<div class="avatar"></div>`;
      return `
        <div class="member-row ${matched?'matched':''}">
          <div class="member-left">
            <button class="btn sm ghost" onclick="editAnggotaDariDaftar('${escHtml(nokk)}','${escHtml(nik)}')">Edit</button>
            <button class="btn sm danger" onclick="hapusAnggotaDariDaftar('${escHtml(nokk)}','${escHtml(nik)}')">Hapus</button>
          </div>
          <div style="display:flex;gap:10px;align-items:flex-start;flex:1;min-width:0">
            ${foto}
            <div class="member-main">
              <div class="member-name">${escHtml(a['NAMA LENGKAP'])}</div>
              <div class="member-meta">
                ${escHtml(a['STATUS HUBUNGAN DALAM KELUARGA'])} • NIK ${escHtml(nik)} • ${escHtml(a['JENIS KELAMIN'])}
              </div>
              ${badgeHtml ? `<div class="badge-row">${badgeHtml}</div>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="kk-card ${isKKMatch?'match':''}">
        <div class="kk-head">
          <div class="kk-head-left">
            <div style="min-width:0">
              <div class="kk-title">${escHtml(kepala['NAMA LENGKAP']||'-')}</div>
              <div class="kk-sub">
                No. KK ${escHtml(nokk)} • ${arr.length} anggota<br>
                ${alamatParts.join(' • ')}
              </div>
            </div>
          </div>
          <div class="kk-actions">
            <button class="btn sm" onclick="openKeluargaModal('${escHtml(nokk)}')">👁 Lihat Keluarga</button>
            <button class="btn sm ghost" onclick="editKKDariDaftar('${escHtml(nokk)}')">Edit KK</button>
            <button class="btn sm danger" onclick="hapusKKDariDaftar('${escHtml(nokk)}')">Hapus KK</button>
          </div>
        </div>
        <div class="kk-body">${membersHtml}</div>
      </div>
    `;
  }).join('');
}

/* ---- EXCEL VIEW ---- */
function renderDaftarExcel(keys){
  const el = document.getElementById('daftarExcel');
  const rowsHtml = keys.map(nokk => {
    const arr = DAFTAR_GROUP[nokk];
    const kepala = arr.find(a => String(a['STATUS HUBUNGAN DALAM KELUARGA']).toUpperCase() === 'KEPALA KELUARGA') || arr[0] || {};
    const kel = arr[0]['KELURAHAN DOMISILI'] || '';
    const rt  = String(arr[0]['RT']||'').replace(/^'/,'');
    const rw  = String(arr[0]['RW']||'').replace(/^'/,'');
    const isKKMatch = DAFTAR_MATCH_KK.has(String(nokk));

    const groupHead = `
      <tr class="kk-group-head">
        <td colspan="16">
          <span class="kk-label">1 KK</span>
          <b>${escHtml(kepala['NAMA LENGKAP']||'-')}</b>
          • No. KK ${escHtml(nokk)} • ${arr.length} anggota
          • ${escHtml(kel)} RT ${escHtml(rt||'-')} / RW ${escHtml(rw||'-')}
          <span class="kk-actions">
            <button class="btn sm" onclick="openKeluargaModal('${escHtml(nokk)}')">👁 Lihat</button>
            <button class="btn sm ghost" onclick="editKKDariDaftar('${escHtml(nokk)}')">Edit KK</button>
            <button class="btn sm danger" onclick="hapusKKDariDaftar('${escHtml(nokk)}')">Hapus KK</button>
          </span>
        </td>
      </tr>
    `;

    const memberRows = arr.map(a => {
      const nik = String(a['NIK']||'');
      const matched = DAFTAR_MATCH_NIK.has(nik);
      return `
        <tr class="member-row-excel ${matched?'matched':''}">
          <td>${escHtml(a['STATUS HUBUNGAN DALAM KELUARGA']||'-')}</td>
          <td class="ellipsis">${escHtml(a['NAMA LENGKAP']||'-')}</td>
          <td>${escHtml(nik)}</td>
          <td>${escHtml(a['JENIS KELAMIN']||'-')}</td>
          <td>${escHtml(a['TEMPAT LAHIR']||'-')}</td>
          <td>${escHtml(a['TANGGAL LAHIR']||'-')}</td>
          <td>${escHtml(a['AGAMA']||'-')}</td>
          <td class="ellipsis">${escHtml(a['PENDIDIKAN']||'-')}</td>
          <td class="ellipsis">${escHtml(a['JENIS PEKERJAAN']||'-')}</td>
          <td>${escHtml(a['STATUS WARGA']||'-')}</td>
          <td>${escHtml(a['STATUS KEKAYAAN']||'-')}</td>
          <td class="ellipsis">${escHtml(a['STATUS KESEHATAN']||'-')}</td>
          <td>${escHtml(a['STATUS KEBERSIHAN']||'-')}</td>
          <td>${escHtml(a['RIWAYAT PENYAKIT']||'-')}</td>
          <td>${escHtml(a['JENIS PENYAKIT']||'-')}</td>
          <td>
            <div class="excel-actions">
              <button class="btn sm ghost" onclick="editAnggotaDariDaftar('${escHtml(nokk)}','${escHtml(nik)}')">Edit</button>
              <button class="btn sm danger" onclick="hapusAnggotaDariDaftar('${escHtml(nokk)}','${escHtml(nik)}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return groupHead + memberRows;
  }).join('');

  el.innerHTML = `
    <div class="excel-wrap">
      <table class="excel-tbl">
        <thead>
          <tr>
            <th>STATUS HUBUNGAN</th>
            <th>NAMA LENGKAP</th>
            <th>NIK</th>
            <th>JK</th>
            <th>TEMPAT LAHIR</th>
            <th>TANGGAL LAHIR</th>
            <th>AGAMA</th>
            <th>PENDIDIKAN</th>
            <th>PEKERJAAN</th>
            <th>STATUS WARGA</th>
            <th>KEKAYAAN</th>
            <th>KESEHATAN</th>
            <th>KEBERSIHAN</th>
            <th>RIWAYAT</th>
            <th>JENIS PENYAKIT</th>
            <th>AKSI</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function renderBadgesFromRow(row){
  const a = {
    StatusWarga: row['STATUS WARGA'],
    StatusKekayaan: row['STATUS KEKAYAAN'],
    StatusKesehatan: row['STATUS KESEHATAN'],
    StatusKebersihan: row['STATUS KEBERSIHAN'],
    RiwayatPenyakit: row['RIWAYAT PENYAKIT']
  };
  return renderBadges(a);
}

/* === EDIT / HAPUS DARI DAFTAR === */
function rowToAnggota(row){
  return {
    StatusHubungan: row['STATUS HUBUNGAN DALAM KELUARGA'],
    NamaLengkap: row['NAMA LENGKAP'],
    NIK: String(row['NIK']||''),
    JenisKelamin: row['JENIS KELAMIN'],
    TempatLahir: row['TEMPAT LAHIR'],
    TanggalLahir: row['TANGGAL LAHIR'],
    Agama: row['AGAMA'],
    Pendidikan: row['PENDIDIKAN'],
    JenisPekerjaan: row['JENIS PEKERJAAN'],
    GolonganDarah: row['GOLONGAN DARAH'],
    StatusPerkawinan: row['STATUS PERKAWINAN'],
    TanggalPerkawinan: row['TANGGAL PERKAWINAN'],
    Kewarganegaraan: row['KEWARGANEGARAAN'],
    NoPaspor: row['NO PASPOR'],
    NoKITAP: row['NO KITAS/KITAP'],
    NamaAyah: row['NAMA AYAH'],
    NamaIbu: row['NAMA IBU'],
    Suku: row['SUKU'],
    StatusKekayaan: row['STATUS KEKAYAAN'],
    StatusKesehatan: row['STATUS KESEHATAN'],
    RiwayatPenyakit: row['RIWAYAT PENYAKIT'],
    JenisPenyakit: row['JENIS PENYAKIT'],
    StatusKebersihan: row['STATUS KEBERSIHAN'],
    NomorTelepon: row['NOMOR TELEPON'],
    FotoSelfieUrl: row['FOTO SELFIE URL'],
    FotoSelfieId: row['FOTO SELFIE ID'],
    FotoRumahUrl: row['FOTO RUMAH URL'],
    FotoRumahId: row['FOTO RUMAH ID'],
    Latitude: row['LATITUDE'],
    Longitude: row['LONGITUDE'],
    AlamatLokasi: row['ALAMAT LOKASI'],
    StatusWarga: row['STATUS WARGA']
  };
}

async function editKKDariDaftar(nokk){
  const arr = DAFTAR_GROUP[nokk];
  if (!arr || !arr.length) return toast('Data tidak ditemukan di memori','warn');
  openInputData();
  document.getElementById('nokk').value = nokk;
  onNoKKInput();
  const d0 = arr[0];
  document.getElementById('alamat').value = d0['ALAMAT']||'';
  document.getElementById('rt').value = String(d0['RT']||'').replace(/^'/,'');
  document.getElementById('rw').value = String(d0['RW']||'').replace(/^'/,'');
  document.getElementById('kelurahanKK').value = d0['KELURAHAN KK']||'';
  document.getElementById('kelurahanDomisili').value = d0['KELURAHAN DOMISILI']||'';
  document.getElementById('kecamatan').value = d0['KECAMATAN']||'';
  document.getElementById('kota').value = d0['KABUPATEN/KOTA']||'';
  document.getElementById('kodepos').value = String(d0['KODE POS']||'').replace(/^'/,'');
  document.getElementById('provinsi').value = d0['PROVINSI']||'';
  ANGGOTA = arr.map(rowToAnggota);
  if (AUTH) applyWilayahLock();
  renderAnggota();
  tandaiBelumDisimpan();
  document.getElementById('cardKK').scrollIntoView({ behavior:'smooth', block:'start' });
  toast('KK dimuat ke form untuk diedit','ok');
}

function editAnggotaDariDaftar(nokk, nik){
  const arr = DAFTAR_GROUP[nokk] || [];
  const row = arr.find(r => String(r['NIK']) === String(nik));
  if (!row) return toast('Anggota tidak ditemukan','warn');
  editKKDariDaftar(nokk).then(() => {
    const idx = ANGGOTA.findIndex(a => String(a.NIK) === String(nik));
    if (idx >= 0) openFormAnggota(idx);
  });
}

async function hapusKKDariDaftar(nokk){
  konfirmasiHapus('kk', nokk);
}

async function hapusAnggotaDariDaftar(nokk, nik){
  const arr = DAFTAR_GROUP[nokk] || [];
  const row = arr.find(r => String(r['NIK']) === String(nik));
  HAPUS_TIPE = 'anggota';
  HAPUS_NOKK = nokk;
  HAPUS_NIK = nik;
  const nama = row ? row['NAMA LENGKAP'] : nik;
  document.getElementById('hapusPesan').textContent = 'Anda yakin ingin menghapus anggota ' + nama + '? Tindakan ini tidak dapat dibatalkan.';
  document.getElementById('hapusPassword').value = '';
  document.getElementById('modalHapus').classList.add('show');
  setTimeout(()=>document.getElementById('hapusPassword').focus(), 200);
}

/* === MODAL HAPUS === */
function konfirmasiHapus(tipe, nokk, nik){
  HAPUS_TIPE = tipe;
  HAPUS_NOKK = nokk || document.getElementById('nokk').value.trim();
  HAPUS_NIK = nik || '';
  if (!HAPUS_NOKK || HAPUS_NOKK.length !== 16) return toast('Isi Nomor KK dulu','warn');
  let pesan = '';
  if (tipe === 'kk') {
    pesan = 'Anda yakin ingin menghapus SELURUH data KK ' + HAPUS_NOKK + ' beserta semua foto? Tindakan ini tidak dapat dibatalkan.';
  } else {
    const a = ANGGOTA.find(x => x.NIK === HAPUS_NIK);
    pesan = 'Anda yakin ingin menghapus anggota ' + (a?a.NamaLengkap:HAPUS_NIK) + '? Tindakan ini tidak dapat dibatalkan.';
  }
  document.getElementById('hapusPesan').textContent = pesan;
  document.getElementById('hapusPassword').value = '';
  document.getElementById('modalHapus').classList.add('show');
  setTimeout(()=>document.getElementById('hapusPassword').focus(), 200);
}
function tutupModalHapus(){
  document.getElementById('modalHapus').classList.remove('show');
  document.getElementById('hapusPassword').value = '';
}
async function prosesHapus(){
  const password = document.getElementById('hapusPassword').value;
  if (!password) return toast('Password wajib diisi','warn');
  showLoading(true);
  try {
    const body = { action: HAPUS_TIPE === 'kk' ? 'deletekk' : 'delete', nokk: HAPUS_NOKK, password };
    if (HAPUS_TIPE === 'anggota') body.nik = HAPUS_NIK;
    const j = await apiPost(body);
    if (j.ok) {
      tutupModalHapus();
      if (HAPUS_TIPE === 'kk') {
        if (document.getElementById('nokk').value.trim() === HAPUS_NOKK) {
          ANGGOTA = []; renderAnggota(); resetFormSilent(); tandaiSudahDisimpan();
        }
        toast('✅ KK dihapus','ok');
      } else {
        const idx = ANGGOTA.findIndex(a => a.NIK === HAPUS_NIK);
        if (idx >= 0) { ANGGOTA.splice(idx, 1); renderAnggota(); }
        toast('✅ Anggota dihapus','ok');
      }
      loadDaftar(false, DAFTAR_PAGE);
      loadStatistik(false);
      loadPeta(false);
    } else toast('Gagal: ' + j.error, 'err');
  } catch(e){ toast('Koneksi gagal: ' + e.message, 'err'); }
  showLoading(false);
}
function resetFormSilent(){
  ['nokk','namaKepala','alamat','rt','rw','kelurahanKK','kelurahanDomisili','kecamatan','kota','kodepos','provinsi'].forEach(id=>document.getElementById(id).value='');
  if (AUTH) applyWilayahLock();
}

/* === PENCARIAN NIK / NO KK / NAMA === */
async function cariData(){
  const by = document.getElementById('cariBy').value;
  const q  = document.getElementById('cariQ').value.trim().toUpperCase();
  const el = document.getElementById('cariHasil');
  if (!q) { el.innerHTML = '<div style="color:var(--muted);font-size:13px">Masukkan kata kunci.</div>'; return; }
  if ((by === 'nik' || by === 'nokk') && q.length !== 16) {
    el.innerHTML = '<div style="color:var(--warn);font-size:13px">' + (by==='nik'?'NIK':'No. KK') + ' harus 16 digit.</div>';
    return;
  }
  showLoading(true);
  try {
    const j = await apiGet('?action=cari&by=' + by + '&q=' + encodeURIComponent(q));
    if (!j.ok) { toast('Gagal cari: ' + j.error, 'err'); showLoading(false); return; }
    if (!j.hasil || !j.hasil.length) {
      el.innerHTML = '<div style="color:var(--muted);font-size:13px">Tidak ditemukan.</div>';
      showLoading(false); return;
    }
    el.innerHTML = `
      <div style="font-size:12px;color:var(--muted);margin-bottom:8px">
        Ditemukan ${j.hasil.length} anggota dari ${j.nokkList.length} KK:
      </div>
      ${j.hasil.map(h => `
        <div class="anggota-item">
          <div>
            <div class="nama">${escHtml(h['NAMA LENGKAP'])}</div>
            <div class="meta">NIK ${escHtml(h['NIK'])} • KK ${escHtml(h['NOMOR KK'])} • ${escHtml(h['STATUS HUBUNGAN DALAM KELUARGA'])}</div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn sm" onclick="muatKeluarga('${escHtml(h['NOMOR KK'])}')">Muat Keluarga</button>
          </div>
        </div>
      `).join('')}
    `;
  } catch(e){ toast('Gagal cari: ' + e.message, 'err'); }
  showLoading(false);
}
async function muatKeluarga(nokk){
  openInputData();
  document.getElementById('nokk').value = nokk;
  onNoKKInput();
  await loadExistingKK();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* === DROPDOWN === */
function isiSelect(id, kat, empty=true){
  const el = document.getElementById(id);
  el.innerHTML = empty ? '<option value="">-- PILIH --</option>' : '';
  (MASTER[kat]||[]).forEach(o => {
    const op = document.createElement('option');
    op.value = o.nilai; op.textContent = o.nilai;
    el.appendChild(op);
  });
}
function isiSemuaDropdown(){
  isiSelect('f_status','STATUS HUBUNGAN',false);
  isiSelect('f_agama','AGAMA');
  isiSelect('f_pendidikan','PENDIDIKAN');
  isiSelect('f_pekerjaan','JENIS PEKERJAAN');
  isiSelect('f_gol','GOLONGAN DARAH');
  isiSelect('f_perkawinan','STATUS PERKAWINAN');
  isiSelect('f_kwn','KEWARGANEGARAAN',false);
  isiSelect('f_suku','SUKU');
  isiSelect('f_kekayaan','STATUS KEKAYAAN');
  isiSelect('f_kesehatan','STATUS KESEHATAN');
  isiSelect('f_riwayat','RIWAYAT PENYAKIT');
  isiSelect('f_kebersihan','STATUS KEBERSIHAN');
  isiSelect('f_warga','STATUS WARGA',false);
  document.getElementById('f_kwn').value = 'WNI';
  document.getElementById('f_kekayaan').value = 'TIDAK DIKETAHUI';
  document.getElementById('f_kesehatan').value = 'TIDAK DIKETAHUI';
  document.getElementById('f_kebersihan').value = 'TIDAK DIKETAHUI';
  document.getElementById('f_warga').value = 'WARGA DOMISILI';
  filterJenis();
}
function filterJenis(){
  const r = document.getElementById('f_riwayat').value;
  const el = document.getElementById('f_jenis');
  el.innerHTML = '<option value="">-- PILIH --</option>';
  (MASTER['JENIS PENYAKIT']||[]).forEach(o => {
    if (!r || o.parent === r) {
      const op = document.createElement('option');
      op.value = o.nilai; op.textContent = o.nilai;
      el.appendChild(op);
    }
  });
}

/* === AUTOCOMPLETE KELURAHAN === */
function acKelKK(q){ acRender('acKelKK', q, 'pilihKelKK'); }
function acKelDom(q){ acRender('acKelDom', q, 'pilihKelDom'); }
function acFilterKel(q){ acRender('acFilterKel', q, 'pilihFilterKel'); }
function acRender(id, q, fn){
  const el = document.getElementById(id);
  q = (q||'').toUpperCase();
  const f = q ? KELURAHAN.filter(k => k.kelurahan.includes(q)) : KELURAHAN;
  if (!f.length) { el.classList.remove('show'); return; }
  el.innerHTML = f.map(k=>`<div class="ac-item" onclick="${fn}('${escHtml(k.kelurahan)}')">${escHtml(k.kelurahan)} — ${escHtml(k.kecamatan)}, ${escHtml(k.kota)}</div>`).join('');
  el.classList.add('show');
}
function pilihKelKK(nama){
  const k = KELURAHAN.find(x=>x.kelurahan===nama); if (!k) return;
  document.getElementById('kelurahanKK').value = k.kelurahan;
  document.getElementById('acKelKK').classList.remove('show');
  autoStatusWarga();
}
function pilihKelDom(nama){
  const k = KELURAHAN.find(x=>x.kelurahan===nama); if (!k) return;
  document.getElementById('kelurahanDomisili').value = k.kelurahan;
  document.getElementById('kecamatan').value = k.kecamatan;
  document.getElementById('kota').value = k.kota;
  document.getElementById('provinsi').value = k.provinsi;
  document.getElementById('kodepos').value = k.kodepos;
  document.getElementById('acKelDom').classList.remove('show');
  autoStatusWarga();
  if (AUTH && AUTH.role !== 'ADMIN') lockRtRwByKel(k.kelurahan);
}
function pilihFilterKel(nama){
  document.getElementById('fKel').value = nama;
  document.getElementById('acFilterKel').classList.remove('show');
  loadDaftar(false, 1);
}
function autoStatusWarga(){
  const kk = document.getElementById('kelurahanKK').value;
  const dom = document.getElementById('kelurahanDomisili').value;
  if (!kk || !dom) return;
  document.getElementById('f_warga').value = (kk===dom) ? 'WARGA DOMISILI' : 'WARGA PENDATANG';
}

/* === DUPLIKAT === */
let noKKTimer=null, nikTimer=null;
function onNoKKInput(){
  const v = document.getElementById('nokk').value.trim();
  document.getElementById('nokkHint').textContent = v.length===16 ? '✅ 16 digit' : 'Wajib 16 digit ('+v.length+'/16)';
  clearTimeout(noKKTimer);
  if (v.length!==16){ document.getElementById('dupKKWarn').classList.remove('show'); return; }
  noKKTimer = setTimeout(async () => {
    try {
      const j = await apiGet('?action=check&nokk='+encodeURIComponent(v));
      const w = document.getElementById('dupKKWarn');
      if (j.ok && j.dupKK && j.dupKK.length){
        w.innerHTML = `⚠ KK sudah ada (${j.dupKK.length} anggota). <a href="#" onclick="loadExistingKK();return false" style="color:var(--acc)">Muat data?</a>`;
        w.classList.add('show');
      } else w.classList.remove('show');
    } catch(e){}
  }, 500);
}
function onNIKInput(){
  const v = document.getElementById('f_nik').value.trim();
  clearTimeout(nikTimer);
  if (v.length!==16){ document.getElementById('dupNIKWarn').classList.remove('show'); return; }
  nikTimer = setTimeout(async () => {
    try {
      const j = await apiGet('?action=check&nik='+encodeURIComponent(v));
      const w = document.getElementById('dupNIKWarn');
      if (j.ok && j.dupNik && j.dupNik.length){
        const d = j.dupNik[0];
        if (AUTH && AUTH.role === 'ADMIN') {
          w.innerHTML = `⚠ NIK sudah terdaftar: ${escHtml(d['NAMA LENGKAP'])} (KK ${escHtml(d['NOMOR KK'])})`;
        } else {
          w.innerHTML = `⚠ NIK sudah terdaftar di sistem`;
        }
        w.classList.add('show');
      } else w.classList.remove('show');
    } catch(e){}
  }, 500);
}

/* === BADGE BUILDER === */
function badgeFor(kategori, nilai){
  if (!nilai) return '';
  const n = String(nilai).toUpperCase();
  let cls = 'bdg-tidakdiketahui';
  if (kategori==='warga'){
    if (n.includes('DOMISILI')) cls='bdg-domisili';
    else if (n.includes('PENDATANG')) cls='bdg-pendatang';
    else if (n.includes('PINDAH')) cls='bdg-pindah';
    else if (n.includes('MENINGGAL')) cls='bdg-meninggal';
  } else if (kategori==='kekayaan'){
    if (n.includes('MISKIN')) cls='bdg-miskinextreme';
    else if (n.includes('TIDAK MAMPU')) cls='bdg-tidakmampu';
    else if (n.includes('MAMPU')) cls='bdg-mampu';
    else cls='bdg-tidakdiketahui';
  } else if (kategori==='kesehatan'){
    if (n.includes('KELAS 1')) cls='bdg-bpjs1';
    else if (n.includes('KELAS 2')) cls='bdg-bpjs2';
    else if (n.includes('KELAS 3')) cls='bdg-bpjs3';
    else if (n.includes('PEMERINTAH')) cls='bdg-bpjspem';
    else if (n.includes('TENAGA KERJA')) cls='bdg-bpjstk';
    else if (n.includes('TIDAK MEMILIKI')) cls='bdg-tidakbpjs';
    else cls='bdg-tidakdiketahui';
  } else if (kategori==='kebersihan'){
    if (n.includes('SUBSIDI')) cls='bdg-subsidi';
    else if (n.includes('DLHK')) cls='bdg-dlhk';
    else if (n.includes('PESERTA LPS')) cls='bdg-lps';
    else if (n.includes('TIDAK IKUT')) cls='bdg-tidaklps';
    else cls='bdg-tidakdiketahui';
  } else if (kategori==='riwayat'){
    if (n.includes('MENULAR') && !n.includes('TIDAK')) cls='bdg-menular';
    else if (n.includes('TIDAK MENULAR')) cls='bdg-tidakmenular';
    else if (n.includes('KETURUNAN')) cls='bdg-keturunan';
    else if (n.includes('TIDAK ADA')) cls='bdg-sehat';
    else return '';
  }
  if (cls==='bdg-tidakdiketahui' && kategori!=='warga') return '';
  return `<span class="bdg ${cls}" title="${escHtml(kategori)}: ${escHtml(nilai)}"><span class="dot"></span>${escHtml(nilai)}</span>`;
}
function renderBadges(a){
  const arr = [];
  if (a.StatusWarga) arr.push(badgeFor('warga', a.StatusWarga));
  if (a.StatusKekayaan && a.StatusKekayaan!=='TIDAK DIKETAHUI') arr.push(badgeFor('kekayaan', a.StatusKekayaan));
  if (a.StatusKesehatan && a.StatusKesehatan!=='TIDAK DIKETAHUI') arr.push(badgeFor('kesehatan', a.StatusKesehatan));
  if (a.StatusKebersihan && a.StatusKebersihan!=='TIDAK DIKETAHUI') arr.push(badgeFor('kebersihan', a.StatusKebersihan));
  if (a.RiwayatPenyakit && a.RiwayatPenyakit!=='TIDAK ADA') arr.push(badgeFor('riwayat', a.RiwayatPenyakit));
  return arr.filter(Boolean).join('');
}
function renderLegend(){
  const el = document.getElementById('legendBadge');
  if (!el) return;
  el.innerHTML = `
    <span class="bdg bdg-domisili"><span class="dot"></span>DOMISILI</span>
    <span class="bdg bdg-pendatang"><span class="dot"></span>PENDATANG</span>
    <span class="bdg bdg-mampu"><span class="dot"></span>MAMPU</span>
    <span class="bdg bdg-tidakmampu"><span class="dot"></span>TIDAK MAMPU</span>
    <span class="bdg bdg-miskinextreme"><span class="dot"></span>MISKIN EXTREME</span>
    <span class="bdg bdg-lps"><span class="dot"></span>PESERTA LPS</span>
    <span class="bdg bdg-menular"><span class="dot"></span>PENYAKIT MENULAR</span>
  `;
}

/* === TOGGLE DATA TAMBAHAN === */
function toggleDataTambahan(){
  const el = document.getElementById('dataTambahan');
  const btn = document.getElementById('btnDataTambahan');
  if (!el) return;
  const show = el.style.display === 'none' || !el.style.display;
  el.style.display = show ? '' : 'none';
  btn.classList.toggle('open', show);
  btn.textContent = (show ? '▾' : '▸') + ' Data Tambahan (opsional)';
}

/* === FORM ANGGOTA === */
function openFormAnggota(idx=-1){
  EDIT_INDEX = idx;
  document.getElementById('modalTitle').textContent = idx>=0 ? 'Edit Anggota' : 'Tambah Anggota';

  // Reset checkbox bulk
  ['bulk_suku','bulk_kekayaan','bulk_kesehatan','bulk_kebersihan','bulk_warga'].forEach(id=>{
    const el = document.getElementById(id); if (el) el.checked = false;
  });

  if (idx>=0){
    const a = ANGGOTA[idx];
    document.getElementById('f_status').value = a.StatusHubungan||'';
    document.getElementById('f_nama').value = a.NamaLengkap||'';
    document.getElementById('f_nik').value = a.NIK||'';
    document.getElementById('f_jk').value = a.JenisKelamin||'LAKI-LAKI';
    document.getElementById('f_tempat').value = a.TempatLahir||'';
    document.getElementById('f_tgl').value = a.TanggalLahir||'';
    document.getElementById('f_agama').value = a.Agama||'';
    document.getElementById('f_pendidikan').value = a.Pendidikan||'';
    document.getElementById('f_pekerjaan').value = a.JenisPekerjaan||'';
    document.getElementById('f_gol').value = a.GolonganDarah||'';
    document.getElementById('f_perkawinan').value = a.StatusPerkawinan||'';
    document.getElementById('f_tglkawin').value = a.TanggalPerkawinan||'';
    document.getElementById('f_kwn').value = a.Kewarganegaraan||'WNI';
    document.getElementById('f_paspor').value = a.NoPaspor||'';
    document.getElementById('f_kitap').value = a.NoKITAP||'';
    document.getElementById('f_ayah').value = a.NamaAyah||'';
    document.getElementById('f_ibu').value = a.NamaIbu||'';
    document.getElementById('f_suku').value = a.Suku||'';
    document.getElementById('f_kekayaan').value = a.StatusKekayaan||'TIDAK DIKETAHUI';
    document.getElementById('f_kesehatan').value = a.StatusKesehatan||'TIDAK DIKETAHUI';
    document.getElementById('f_riwayat').value = a.RiwayatPenyakit||'';
    filterJenis();
    document.getElementById('f_jenis').value = a.JenisPenyakit||'';
    document.getElementById('f_kebersihan').value = a.StatusKebersihan||'TIDAK DIKETAHUI';
    document.getElementById('f_telp').value = a.NomorTelepon||'';
    document.getElementById('f_warga').value = a.StatusWarga||'WARGA DOMISILI';
    document.getElementById('f_lat').value = a.Latitude||'';
    document.getElementById('f_lng').value = a.Longitude||'';
    document.getElementById('f_alamatlok').value = a.AlamatLokasi||'';
    document.getElementById('f_cariAlamat').value = '';
    document.getElementById('cariAlamatStatus').textContent = 'Jika alamat ditemukan, peta otomatis menandai lokasi. Jika tidak, klik manual di peta.';
    document.getElementById('cariAlamatStatus').className = 'hint';
    if (a.FotoSelfieUrl){ const p=document.getElementById('selfiePreview'); p.src=a.FotoSelfieUrl; p.style.display='block'; }
    if (a.FotoRumahUrl){ const p=document.getElementById('rumahPreview'); p.src=a.FotoRumahUrl; p.style.display='block'; }
  } else clearFormAnggota();

  // Tutup data tambahan default
  const dt = document.getElementById('dataTambahan');
  const bt = document.getElementById('btnDataTambahan');
  if (dt) { dt.style.display = 'none'; }
  if (bt) { bt.classList.remove('open'); bt.textContent = '▸ Data Tambahan (opsional)'; }

  document.getElementById('modalForm').classList.add('show');
  setTimeout(()=>{ if (MAP) MAP.invalidateSize(); }, 200);
}
function clearFormAnggota(){
  ['f_nama','f_nik','f_tempat','f_tgl','f_tglkawin','f_paspor','f_kitap','f_ayah','f_ibu','f_telp','f_lat','f_lng','f_alamatlok','f_cariAlamat'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('f_jk').value='LAKI-LAKI';
  document.getElementById('f_kwn').value='WNI';
  document.getElementById('f_warga').value='WARGA DOMISILI';
  ['f_agama','f_pendidikan','f_pekerjaan','f_gol','f_perkawinan','f_suku'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('f_kekayaan').value='TIDAK DIKETAHUI';
  document.getElementById('f_kesehatan').value='TIDAK DIKETAHUI';
  document.getElementById('f_kebersihan').value='TIDAK DIKETAHUI';
  document.getElementById('f_riwayat').value='';
  document.getElementById('f_jenis').innerHTML='<option value="">-- PILIH --</option>';
  SELFIE_BASE64=''; RUMAH_BASE64='';
  document.getElementById('selfiePreview').style.display='none';
  document.getElementById('rumahPreview').style.display='none';
  document.getElementById('f_selfie').value='';
  document.getElementById('f_rumah').value='';
  document.getElementById('dupNIKWarn').classList.remove('show');
  document.getElementById('cariAlamatStatus').textContent = 'Jika alamat ditemukan, peta otomatis menandai lokasi. Jika tidak, klik manual di peta.';
  document.getElementById('cariAlamatStatus').className = 'hint';
  if (MARKER && MAP) { MAP.removeLayer(MARKER); MARKER = null; }
}
function closeFormAnggota(){ document.getElementById('modalForm').classList.remove('show'); }

function onStatusChange(){
  const st = document.getElementById('f_status').value;
  if (st === 'ANAK'){
    const kk = ANGGOTA.find(a=>a.StatusHubungan==='KEPALA KELUARGA');
    const ist = ANGGOTA.find(a=>a.StatusHubungan==='ISTERI');
    if (kk && !document.getElementById('f_ayah').value) document.getElementById('f_ayah').value = (kk.NamaLengkap||'').toUpperCase();
    if (ist && !document.getElementById('f_ibu').value) document.getElementById('f_ibu').value = (ist.NamaLengkap||'').toUpperCase();
  }
}

function previewSelfie(ev){
  const file = ev.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width=400; c.height=600;
      const ctx = c.getContext('2d');
      const r = Math.max(400/img.width, 600/img.height);
      const w = img.width*r, h = img.height*r;
      ctx.drawImage(img, (400-w)/2, (600-h)/2, w, h);
      SELFIE_BASE64 = c.toDataURL('image/jpeg', 0.85);
      const p = document.getElementById('selfiePreview'); p.src = SELFIE_BASE64; p.style.display='block';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function previewRumah(ev){
  const file = ev.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => { RUMAH_BASE64 = e.target.result; const p=document.getElementById('rumahPreview'); p.src=e.target.result; p.style.display='block'; };
  reader.readAsDataURL(file);
}

/* === SIMPAN ANGGOTA + BULK APPLY === */
function simpanAnggota(){
  const status = document.getElementById('f_status').value;
  const nama = document.getElementById('f_nama').value.trim().toUpperCase();
  const nik = document.getElementById('f_nik').value.trim();
  if (!status) return toast('STATUS HUBUNGAN wajib dipilih','warn');
  if (!nama) return toast('NAMA LENGKAP wajib diisi','warn');
  if (nik.length !== 16) return toast('NIK harus 16 digit','warn');
  if (ANGGOTA.some((a,i)=> a.NIK===nik && i!==EDIT_INDEX)) return toast('NIK sudah ada di daftar anggota','warn');

  const a = {
    StatusHubungan: status, NamaLengkap: nama, NIK: nik,
    JenisKelamin: document.getElementById('f_jk').value,
    TempatLahir: document.getElementById('f_tempat').value.toUpperCase(),
    TanggalLahir: document.getElementById('f_tgl').value,
    Agama: document.getElementById('f_agama').value,
    Pendidikan: document.getElementById('f_pendidikan').value,
    JenisPekerjaan: document.getElementById('f_pekerjaan').value,
    GolonganDarah: document.getElementById('f_gol').value,
    StatusPerkawinan: document.getElementById('f_perkawinan').value,
    TanggalPerkawinan: document.getElementById('f_tglkawin').value,
    Kewarganegaraan: document.getElementById('f_kwn').value,
    NoPaspor: document.getElementById('f_paspor').value.toUpperCase(),
    NoKITAP: document.getElementById('f_kitap').value.toUpperCase(),
    NamaAyah: document.getElementById('f_ayah').value.toUpperCase(),
    NamaIbu: document.getElementById('f_ibu').value.toUpperCase(),
    Suku: document.getElementById('f_suku').value,
    StatusKekayaan: document.getElementById('f_kekayaan').value,
    StatusKesehatan: document.getElementById('f_kesehatan').value,
    RiwayatPenyakit: document.getElementById('f_riwayat').value,
    JenisPenyakit: document.getElementById('f_jenis').value,
    StatusKebersihan: document.getElementById('f_kebersihan').value,
    NomorTelepon: document.getElementById('f_telp').value,
    StatusWarga: document.getElementById('f_warga').value,
    Latitude: document.getElementById('f_lat').value,
    Longitude: document.getElementById('f_lng').value,
    AlamatLokasi: document.getElementById('f_alamatlok').value.toUpperCase()
  };
  if (SELFIE_BASE64) a.FotoSelfieBase64 = SELFIE_BASE64;
  if (RUMAH_BASE64) a.FotoRumahBase64 = RUMAH_BASE64;
  if (EDIT_INDEX >= 0){
    const old = ANGGOTA[EDIT_INDEX];
    if (!a.FotoSelfieBase64 && old.FotoSelfieUrl){ a.FotoSelfieUrl=old.FotoSelfieUrl; a.FotoSelfieId=old.FotoSelfieId; }
    if (!a.FotoRumahBase64 && old.FotoRumahUrl){ a.FotoRumahUrl=old.FotoRumahUrl; a.FotoRumahId=old.FotoRumahId; }
    ANGGOTA[EDIT_INDEX] = a;
  } else ANGGOTA.push(a);

  // === BULK APPLY ===
  const bulkFields = [
    { id:'bulk_suku', field:'Suku', label:'SUKU' },
    { id:'bulk_kekayaan', field:'StatusKekayaan', label:'STATUS KEKAYAAN' },
    { id:'bulk_kesehatan', field:'StatusKesehatan', label:'STATUS KESEHATAN' },
    { id:'bulk_kebersihan', field:'StatusKebersihan', label:'STATUS KEBERSIHAN' },
    { id:'bulk_warga', field:'StatusWarga', label:'STATUS WARGA' }
  ];
  const applied = [];
  bulkFields.forEach(bf => {
    const cb = document.getElementById(bf.id);
    if (cb && cb.checked) {
      applied.push(bf);
    }
  });
  if (applied.length){
    const total = ANGGOTA.length;
    const desc = applied.map(bf => bf.label + ' = ' + (a[bf.field]||'-')).join('\n');
    const ok = confirm(
      'Terapkan ke SEMUA ' + total + ' anggota KK?\n\n' + desc + '\n\n' +
      'Anggota yang sudah ada akan ikut berubah. Lanjutkan?'
    );
    if (!ok){
      // Batalkan bulk: kembalikan hanya anggota yang diedit
      toast('Bulk apply dibatalkan — hanya anggota ini yang berubah','warn');
    } else {
      applied.forEach(bf => {
        const val = a[bf.field];
        ANGGOTA.forEach((anggota, i) => {
          if (i !== (EDIT_INDEX >= 0 ? EDIT_INDEX : ANGGOTA.length-1)) {
            anggota[bf.field] = val;
          }
        });
      });
      toast('✅ ' + applied.length + ' field diterapkan ke semua ' + total + ' anggota','ok');
    }
  }

  renderAnggota();
  closeFormAnggota();
  tandaiBelumDisimpan();
  toast('Anggota ' + (EDIT_INDEX>=0?'diperbarui':'ditambahkan') + ' — jangan lupa Simpan Semua','ok');
}

function renderAnggota(){
  const el = document.getElementById('anggotaList');
  const judul = document.getElementById('judulAnggota');
  if (!ANGGOTA.length){
    el.innerHTML = '<div style="color:var(--muted);font-size:13px">Belum ada anggota.</div>';
    document.getElementById('previewKK').textContent = 'Belum ada anggota.';
    if (judul) judul.textContent = '👨‍👩‍👧‍👦 Anggota Keluarga';
    return;
  }
  const urut = [...ANGGOTA].map((a,i)=>({a,i})).sort((x,y)=>{
    const p={'KEPALA KELUARGA':1,'ISTERI':2,'ANAK':3,'ORANG TUA':4,'CUCU':5,'FAMILI LAIN':6,'PEMBANTU':7};
    return (p[x.a.StatusHubungan]||99)-(p[y.a.StatusHubungan]||99);
  });
  el.innerHTML = urut.map(({a,i})=>`
    <div class="anggota-item">
      <div style="display:flex;gap:12px;align-items:flex-start">
        ${a.FotoSelfieUrl?`<img class="avatar" src="${escHtml(a.FotoSelfieUrl)}">`:`<div class="avatar"></div>`}
        <div>
          <div class="nama">${escHtml(a.NamaLengkap)}</div>
          <div class="meta">${escHtml(a.StatusHubungan)} • NIK ${escHtml(a.NIK)} • ${escHtml(a.JenisKelamin)}</div>
          <div class="badge-row">${renderBadges(a)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <button class="btn sm ghost" onclick="openFormAnggota(${i})">Edit</button>
        <button class="btn sm danger" onclick="hapusAnggota(${i})">Hapus</button>
      </div>
    </div>`).join('');
  const kk = ANGGOTA.find(a=>a.StatusHubungan==='KEPALA KELUARGA');
  if (kk) document.getElementById('namaKepala').value = kk.NamaLengkap;
  const total = ANGGOTA.length;
  if (judul) judul.textContent = '👨‍👩‍👧‍👦 Anggota Keluarga (' + total + ' orang)';
  document.getElementById('previewKK').innerHTML = `
    <b>${kk?escHtml(kk.NamaLengkap):'-'}</b> • ${total} anggota •
    ${ANGGOTA.filter(a=>a.StatusHubungan==='ANAK').length} anak •
    ${ANGGOTA.filter(a=>a.StatusHubungan==='ISTERI').length} isteri`;
}
function hapusAnggota(i){
  const a = ANGGOTA[i];
  const nokk = document.getElementById('nokk').value.trim();
  konfirmasiHapus('anggota', nokk, a.NIK);
}

/* === SUBMIT === */
async function submitSemua(){
  const nokk = document.getElementById('nokk').value.trim();
  if (nokk.length !== 16) return toast('Nomor KK harus 16 digit','warn');
  if (!ANGGOTA.length) return toast('Belum ada anggota','warn');
  if (!ANGGOTA.some(a=>a.StatusHubungan==='KEPALA KELUARGA')) return toast('Wajib ada KEPALA KELUARGA','warn');

  const kel = document.getElementById('kelurahanDomisili').value.trim().toUpperCase();
  const rt = document.getElementById('rt').value.trim().toUpperCase();
  const rw = document.getElementById('rw').value.trim().toUpperCase();
  if (!kel) return toast('Kelurahan domisili wajib diisi','warn');
  if (!userBolehWilayahClient(kel, rt, rw)) return toast('Wilayah tidak sesuai hak akses','err');

  showLoading(true);
  document.getElementById('btnSubmit').disabled = true;
  const kkInfo = {
    namaKepala: document.getElementById('namaKepala').value,
    alamat: document.getElementById('alamat').value.toUpperCase(),
    rt: document.getElementById('rt').value,
    rw: document.getElementById('rw').value,
    kelurahanKK: document.getElementById('kelurahanKK').value.toUpperCase(),
    kelurahanDomisili: kel,
    kecamatan: document.getElementById('kecamatan').value.toUpperCase(),
    kota: document.getElementById('kota').value.toUpperCase(),
    kodepos: document.getElementById('kodepos').value,
    provinsi: document.getElementById('provinsi').value.toUpperCase()
  };
  try {
    const j = await apiPost({ action:'save', nokk, kkInfo, anggota: ANGGOTA });
    if (j.ok) {
      toast('✅ Data KK tersimpan & terverifikasi','ok');
      tandaiSudahDisimpan();
      loadDaftar(false, DAFTAR_PAGE);
      loadStatistik(false);
      loadPeta(false);
    } else toast('Gagal: '+j.error,'err');
  } catch(e){ toast('Koneksi gagal: '+e.message,'err'); }
  showLoading(false);
  document.getElementById('btnSubmit').disabled = false;
}

async function loadExistingKK(){
  const nokk = document.getElementById('nokk').value.trim();
  if (nokk.length !== 16) return toast('Isi Nomor KK dulu','warn');
  showLoading(true);
  try {
    const j = await apiGet('?action=list&nokk=' + encodeURIComponent(nokk));
    if (j.ok && j.data.length){
      ANGGOTA = j.data.map(rowToAnggota);
      const d0 = j.data[0];
      document.getElementById('alamat').value = d0['ALAMAT']||'';
      document.getElementById('rt').value = String(d0['RT']||'').replace(/^'/,'');
      document.getElementById('rw').value = String(d0['RW']||'').replace(/^'/,'');
      document.getElementById('kelurahanKK').value = d0['KELURAHAN KK']||'';
      document.getElementById('kelurahanDomisili').value = d0['KELURAHAN DOMISILI']||'';
      document.getElementById('kecamatan').value = d0['KECAMATAN']||'';
      document.getElementById('kota').value = d0['KABUPATEN/KOTA']||'';
      document.getElementById('kodepos').value = String(d0['KODE POS']||'').replace(/^'/,'');
      document.getElementById('provinsi').value = d0['PROVINSI']||'';
      if (AUTH) applyWilayahLock();
      renderAnggota();
      tandaiBelumDisimpan();
      toast('Data KK dimuat','ok');
    } else toast('KK tidak ditemukan','warn');
  } catch(e){ toast('Gagal memuat','err'); }
  showLoading(false);
}

function resetForm(){
  if (!confirm('Reset semua isian?')) return;
  resetFormSilent();
  ANGGOTA=[]; renderAnggota(); tandaiSudahDisimpan(); toast('Form direset','ok');
}

/* === MAP INPUT + CARI ALAMAT === */
function initMapInput(){
  if (MAP) return;
  const el = document.getElementById('mapInput');
  if (!el) return;
  MAP = L.map('mapInput').setView([0.5071, 101.4478], 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution:'© OpenStreetMap' }).addTo(MAP);
  MAP.on('click', e => setMarker(e.latlng.lat, e.latlng.lng, true));
}
function setMarker(lat, lng, reverseGeocode){
  if (MARKER) MAP.removeLayer(MARKER);
  MARKER = L.marker([lat,lng]).addTo(MAP);
  document.getElementById('f_lat').value = lat.toFixed(6);
  document.getElementById('f_lng').value = lng.toFixed(6);
  MAP.setView([lat,lng], 15);
  if (!reverseGeocode) {
    document.getElementById('f_alamatlok').value = lat.toFixed(6)+', '+lng.toFixed(6);
  }
  if (reverseGeocode) {
    reverseGeocodeAlamat(lat, lng);
  }
}
function lokasiSaya(){
  if (!navigator.geolocation) return toast('Geolocation tidak didukung','warn');
  navigator.geolocation.getCurrentPosition(
    pos => { setMarker(pos.coords.latitude, pos.coords.longitude, true); toast('Lokasi ditemukan','ok'); },
    err => toast('Gagal: '+err.message,'err')
  );
}

/* === CARI ALAMAT (Nominatim) === */
const PEKANBARU_VIEWBOX = '101.30,0.40,101.60,0.60'; // kiri,bawah,kanan,atas

async function cariAlamat(){
  const q = document.getElementById('f_cariAlamat').value.trim();
  const status = document.getElementById('cariAlamatStatus');
  if (!q) {
    status.textContent = 'Ketik alamat terlebih dahulu.';
    status.className = 'hint err';
    return;
  }
  const key = q.toUpperCase();
  if (GEOCODE_CACHE[key]) {
    const r = GEOCODE_CACHE[key];
    if (r.found) {
      setMarker(r.lat, r.lon, false);
      document.getElementById('f_alamatlok').value = r.display.toUpperCase();
      status.textContent = '✅ Ditemukan (dari cache): ' + r.display;
      status.className = 'hint ok';
    } else {
      status.textContent = '❌ Alamat tidak ditemukan di area Pekanbaru. Silakan klik manual di peta.';
      status.className = 'hint err';
    }
    return;
  }
  status.textContent = '⏳ Mencari alamat di area Pekanbaru...';
  status.className = 'hint loading';
  try {
    const url = 'https://nominatim.openstreetmap.org/search'
      + '?format=json&limit=1'
      + '&countrycodes=id'
      + '&viewbox=' + PEKANBARU_VIEWBOX
      + '&bounded=1'
      + '&accept-language=id'
      + '&q=' + encodeURIComponent(q);
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    const data = await res.json();
    if (data && data.length) {
      const r = data[0];
      const lat = parseFloat(r.lat), lon = parseFloat(r.lon);
      GEOCODE_CACHE[key] = { found:true, lat, lon, display:r.display_name };
      setMarker(lat, lon, false);
      document.getElementById('f_alamatlok').value = r.display_name.toUpperCase();
      status.textContent = '✅ Ditemukan: ' + r.display_name;
      status.className = 'hint ok';
    } else {
      GEOCODE_CACHE[key] = { found:false };
      status.textContent = '❌ Alamat tidak ditemukan di area Pekanbaru. Silakan klik manual di peta.';
      status.className = 'hint err';
    }
  } catch(e) {
    status.textContent = '⚠ Gagal mencari alamat: ' + e.message + '. Silakan klik manual di peta.';
    status.className = 'hint err';
  }
}

async function reverseGeocodeAlamat(lat, lng){
  const status = document.getElementById('cariAlamatStatus');
  const key = 'REV_' + lat.toFixed(5) + ',' + lng.toFixed(5);
  if (GEOCODE_CACHE[key]) {
    document.getElementById('f_alamatlok').value = GEOCODE_CACHE[key].toUpperCase();
    return;
  }
  status.textContent = '⏳ Mengisi alamat lokasi...';
  status.className = 'hint loading';
  try {
    const url = 'https://nominatim.openstreetmap.org/reverse'
      + '?format=json'
      + '&lat=' + lat
      + '&lon=' + lng
      + '&zoom=18'
      + '&addressdetails=1'
      + '&accept-language=id';
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    const data = await res.json();
    if (data && data.display_name) {
      const disp = data.display_name.toUpperCase();
      GEOCODE_CACHE[key] = disp;
      document.getElementById('f_alamatlok').value = disp;
      status.textContent = '✅ Alamat lokasi terisi otomatis.';
      status.className = 'hint ok';
    } else {
      document.getElementById('f_alamatlok').value = lat.toFixed(6) + ', ' + lng.toFixed(6);
      status.textContent = '⚠ Alamat tidak ditemukan otomatis, menggunakan koordinat.';
      status.className = 'hint err';
    }
  } catch(e) {
    document.getElementById('f_alamatlok').value = lat.toFixed(6) + ', ' + lng.toFixed(6);
    status.textContent = '⚠ Reverse geocode gagal, menggunakan koordinat.';
    status.className = 'hint err';
  }
}

async function reverseGeocodeAlamat(lat, lng){
  const status = document.getElementById('cariAlamatStatus');
  const key = 'REV_' + lat.toFixed(5) + ',' + lng.toFixed(5);
  if (GEOCODE_CACHE[key]) {
    document.getElementById('f_alamatlok').value = GEOCODE_CACHE[key].toUpperCase();
    return;
  }
  status.textContent = '⏳ Mengisi alamat lokasi...';
  status.className = 'hint loading';
  try {
    const url = 'https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lat + '&lon=' + lng;
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    const data = await res.json();
    if (data && data.display_name) {
      const disp = data.display_name.toUpperCase();
      GEOCODE_CACHE[key] = disp;
      document.getElementById('f_alamatlok').value = disp;
      status.textContent = '✅ Alamat lokasi terisi otomatis.';
      status.className = 'hint ok';
    } else {
      document.getElementById('f_alamatlok').value = lat.toFixed(6) + ', ' + lng.toFixed(6);
      status.textContent = '⚠ Alamat tidak ditemukan otomatis, menggunakan koordinat.';
      status.className = 'hint err';
    }
  } catch(e) {
    document.getElementById('f_alamatlok').value = lat.toFixed(6) + ', ' + lng.toFixed(6);
    status.textContent = '⚠ Reverse geocode gagal, menggunakan koordinat.';
    status.className = 'hint err';
  }
}
