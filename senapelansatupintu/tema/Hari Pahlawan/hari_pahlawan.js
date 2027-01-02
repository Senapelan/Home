/* Efek visual tema: Hari Pahlawan
   Aman dimuat ulang; menghentikan instance tema sebelumnya. */
(() => {
  const key = '__senapelanThemeRuntime';
  try { window[key]?.destroy?.(); } catch (_) {}
  const style = document.createElement('style');
  style.dataset.themeEffect = 'Hari Pahlawan';
  style.textContent = `
    @media (prefers-reduced-motion: no-preference) {
      body { animation: themePageIn_Hari_Pahlawan .42s ease-out both; }
      .card, .panel, .modal, button { transition: box-shadow .22s ease, filter .22s ease, transform .22s ease; }
      button:hover { filter: brightness(1.06); }
    }
    @keyframes themePageIn_Hari_Pahlawan { from { opacity:.82; } to { opacity:1; } }
  `;
  document.head.appendChild(style);
  window[key] = { destroy() { style.remove(); delete window[key]; } };
})();
