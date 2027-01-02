const FALLBACK_VIDEO = 'https://senapelan.github.io/Home/data/video/home.mp4';
function setLoginVideo(url){
  const v = $('bgVideo'), src = $('bgVideoSource'), panel = $('panelLeft');
  if (!v || !src || !panel || !/^https?:\/\//i.test(String(url || '').trim())) {
    if (panel) panel.classList.add('video-off');
    return;
  }
  src.src = url; v.muted = true; v.defaultMuted = true; v.playsInline = true;
  v.setAttribute('muted',''); v.setAttribute('playsinline','');
  v.setAttribute('webkit-playsinline',''); v.load();
  const play = () => { const p = v.play(); if (p && p.catch) p.catch(err => console.warn('[video] autoplay:', err)); };
  v.addEventListener('playing', () => { panel.classList.remove('video-off'); v.classList.add('ready'); }, {once:true});
  v.addEventListener('loadeddata', () => { panel.classList.remove('video-off'); v.classList.add('ready'); }, {once:true});
  v.addEventListener('error', () => { panel.classList.add('video-off'); v.classList.remove('ready'); }, {once:true});
  play();
  ['click','touchstart','keydown'].forEach(ev => window.addEventListener(ev, () => { if (v.paused) play(); }, {once:true,passive:true}));
}
async function loadLoginVideo(){
  let url = '';
  try {
    const res = await api({action:'getBrand'});
    const d = (res && res.data) || {};
    url = d.WALPAPER_VIDEO_LOGIN || d.WALLPAPER_VIDEO_LOGIN || d.VIDEO_URL || d.WALPAPER_VIDEO || '';
  } catch(err) { console.warn('[video] getBrand gagal, gunakan video fallback', err); }
  setLoginVideo(url || FALLBACK_VIDEO);
}

let CAPTCHA_ID = '';
let REDIRECT_TARGET = '';

function showMsg(text, type){
  const el = $('msg');
  el.className = 'msg show ' + (type || 'info');
  const ic = { error:'✕', success:'✓', info:'ℹ' }[type] || 'ℹ';
  el.innerHTML = '<span>' + ic + '</span><span>' + esc(text) + '</span>';
}
function hideMsg(){ $('msg').className = 'msg'; }

async function loadCaptcha(){
  const box = $('captchaBox');
  const btn = $('captchaRefresh');
  box.innerHTML = '<span style="font-size:11px;color:var(--muted)">Memuat…</span>';
  btn.disabled = true;
  try {
    const res = await api({ action:'getCaptcha' });
    CAPTCHA_ID = res.id || '';
    if (res.svg) {
      box.innerHTML = '<img src="' + res.svg + '" alt="captcha"/>';
    } else {
      box.innerHTML = '<span style="font-size:11px;color:var(--danger)">Gagal</span>';
    }
    $('captchaAnswer').value = '';
  } catch(err){
    box.innerHTML = '<span style="font-size:11px;color:var(--danger)">Gagal</span>';
    toast('Gagal memuat captcha: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
  }
}

function togglePwd(){
  const inp = $('password');
  const btn = $('eyeBtn');
  if (inp.type === 'password'){ inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁️'; }
}

function showForgot(){
  toast('Hubungi Admin / Super Admin untuk reset password.', 'info');
}

function resolveRedirect(){
  // Ambil ?redirect= dari URL, validasi aman, fallback dashboard
  const params = new URLSearchParams(location.search);
  const raw = params.get('redirect') || '';
  const safe = (typeof safeReturnUrl === 'function') ? safeReturnUrl(raw) : '';
  return safe || 'dashboard_senapelansatupintu.html';
}

async function doLogin(e){
  e.preventDefault();
  hideMsg();

  const username = $('username').value.trim();
  const password = $('password').value;
  const captchaAnswer = $('captchaAnswer').value.trim();

  if (!username){ showMsg('Username wajib diisi','error'); $('username').focus(); return; }
  if (!password){ showMsg('Password wajib diisi','error'); $('password').focus(); return; }
  if (!captchaAnswer){ showMsg('Kode keamanan wajib diisi','error'); $('captchaAnswer').focus(); return; }
  if (!CAPTCHA_ID){ showMsg('Captcha belum dimuat. Klik ⟳ untuk memuat ulang.','error'); return; }

  const btn = $('btnLogin');
  const label = $('btnLabel');
  btn.disabled = true;
  label.innerHTML = '<span class="spinner"></span> Memproses…';

  try {
    const res = await api({
      action: 'login',
      username, password,
      captchaId: CAPTCHA_ID,
      captchaAnswer
    });

    const d = res.data || {};
    const payload = {
      username:    d.USERNAME     || username,
      nama_user:   d.NAMA_LENGKAP || d.NAMA || username,
      email:       d.EMAIL        || '',
      role:        d.HAK_AKSES    || 'User',
      id_user:     d.ID_USER      || '',
      jabatan:     d.JABATAN      || '',
      kategori:    d.STATUS_AKUN  || '',
      wilayah:     d.WILAYAH      || '',
      no_hp:       d.NO_HP        || '',
      foto_profil: d.FOTO_PROFIL  || '',
      instansi:    d.INSTANSI     || ''
    };

    Session.set(payload, 'short');
    const target = REDIRECT_TARGET || 'dashboard_senapelansatupintu.html';
    showMsg('Login berhasil. Mengalihkan…','success');
    setTimeout(() => { location.replace(target); }, 400);

  } catch(err){
    showMsg(err.message || 'Login gagal','error');
    btn.disabled = false;
    label.textContent = 'Masuk →';
    $('password').focus();
    $('password').select();
    loadCaptcha();
  }
}

async function loadBrand(){
  try {
    const res = await api({ action:'getBrand' });
    if (res.data && res.data.ICON_URL){
      const url = esc(res.data.ICON_URL);
      ['brandLogoLeft','brandLogoTop'].forEach(id => {
        const el = $(id);
        if (el) el.innerHTML = '<img src="' + url + '" alt=""/>';
      });
    }
  } catch(_) {}
}

document.addEventListener('DOMContentLoaded', async () => {
  $('year').textContent = new Date().getFullYear();

  // Siapkan target redirect (validasi same-origin)
  REDIRECT_TARGET = resolveRedirect();
  if (REDIRECT_TARGET && REDIRECT_TARGET !== 'dashboard_senapelansatupintu.html') {
    // Ubah subjudul agar user tahu akan diarahkan ke halaman yang dituju
    const sub = $('loginSub');
    if (sub) sub.textContent = 'Masuk untuk melanjutkan ke halaman yang Anda tuju';
  }

  // Jika sudah punya session valid → langsung ke target
  const s = Session.all();
  if (s && s.username){
    await autoSyncSession();
    location.replace(REDIRECT_TARGET);
    return;
  }

  loadBrand();
  loadLoginVideo();
  loadCaptcha();
  setTimeout(() => $('username').focus(), 200);

  $('username').addEventListener('keydown', (e) => {
    if (e.key === 'Enter'){ e.preventDefault(); $('password').focus(); }
  });
});
