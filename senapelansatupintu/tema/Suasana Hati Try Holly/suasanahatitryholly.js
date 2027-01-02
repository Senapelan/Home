/*
 * SENAPELAN SUPER APP — SUASANA HATI TRY HOLLY
 * Animated starfield, distant nebulae and occasional shooting stars.
 * No external dependencies. Safe to load again when switching themes.
 */
(() => {
  'use strict';

  const runtimeKey = '__senapelanThemeRuntime';
  try { window[runtimeKey]?.destroy?.(); } catch (_) {}

  const reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const backdrop = document.createElement('div');
  backdrop.id = 'senapelan-cosmic-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML = `
    <div class="cosmic-nebula one"></div>
    <div class="cosmic-nebula two"></div>
    <div class="cosmic-planet"></div>
  `;

  const canvas = document.createElement('canvas');
  canvas.id = 'senapelan-cosmic-stars';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { alpha: true });

  let width = 0, height = 0, dpr = 1, raf = 0, lastFrame = 0;
  let stars = [], meteors = [], destroyed = false;
  let resizeTimer = 0;

  const rand = (min, max) => Math.random() * (max - min) + min;

  function createStars() {
    const count = Math.min(260, Math.max(95, Math.round((width * height) / 6500)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: rand(.35, 1.45),
      alpha: rand(.24, .88),
      phase: rand(0, Math.PI * 2),
      speed: rand(.35, 1.25),
      drift: rand(-.035, .035),
      hue: Math.random() > .72 ? rand(185, 215) : rand(220, 270)
    }));
  }

  function resize() {
    if (destroyed) return;
    const rect = document.documentElement.getBoundingClientRect();
    width = Math.max(window.innerWidth, rect.width || 0);
    height = Math.max(window.innerHeight, document.documentElement.scrollHeight || 0);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
  }

  function spawnMeteor() {
    if (meteors.length >= 2) return;
    const startX = rand(width * .35, width * 1.05);
    const startY = rand(-30, height * .48);
    const angle = rand(2.25, 2.65);
    const speed = rand(8, 13);
    meteors.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0, maxLife: rand(34, 55),
      length: rand(65, 135),
      hue: Math.random() > .5 ? 192 : 252
    });
  }

  function draw(time) {
    if (destroyed || !ctx) return;
    if (document.hidden) {
      raf = 0;
      return;
    }

    const delta = lastFrame ? Math.min(2, (time - lastFrame) / 16.67) : 1;
    lastFrame = time;
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      star.phase += .012 * star.speed * delta;
      star.x += star.drift * delta;
      if (star.x < -2) star.x = width + 2;
      if (star.x > width + 2) star.x = -2;
      const twinkle = .58 + Math.sin(star.phase) * .32;
      const alpha = Math.max(.08, star.alpha * twinkle);
      ctx.beginPath();
      ctx.fillStyle = `hsla(${star.hue},95%,${star.hue < 220 ? 78 : 84}%,${alpha})`;
      ctx.arc(star.x, star.y, star.r * (twinkle > .78 ? 1.12 : 1), 0, Math.PI * 2);
      ctx.fill();
      if (star.r > 1.15 && twinkle > .8) {
        ctx.strokeStyle = `rgba(150,205,255,${alpha * .28})`;
        ctx.lineWidth = .55;
        ctx.beginPath();
        ctx.moveTo(star.x - 3.5, star.y);
        ctx.lineTo(star.x + 3.5, star.y);
        ctx.moveTo(star.x, star.y - 3.5);
        ctx.lineTo(star.x, star.y + 3.5);
        ctx.stroke();
      }
    }

    if (!reduceMotion && Math.random() < .0032) spawnMeteor();

    meteors = meteors.filter(m => m.life < m.maxLife);
    for (const m of meteors) {
      m.x += m.vx * delta;
      m.y += m.vy * delta;
      m.life += delta;
      const progress = m.life / m.maxLife;
      const alpha = Math.sin(Math.min(1, progress) * Math.PI) * .82;
      const tailX = m.x - m.vx * (m.length / 11);
      const tailY = m.y - m.vy * (m.length / 11);
      const gradient = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      gradient.addColorStop(0, `hsla(${m.hue},100%,94%,${alpha})`);
      gradient.addColorStop(.18, `hsla(${m.hue},100%,75%,${alpha * .7})`);
      gradient.addColorStop(1, `hsla(${m.hue},100%,65%,0)`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle = `rgba(225,246,255,${alpha})`;
      ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = window.requestAnimationFrame(draw);
  }

  function start() {
    if (destroyed || raf || reduceMotion) return;
    lastFrame = 0;
    raf = window.requestAnimationFrame(draw);
  }

  function onVisibility() {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else {
      start();
    }
  }

  function onResize() {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  }

  document.body.prepend(backdrop);
  document.body.appendChild(canvas);
  resize();

  if (reduceMotion) {
    // Still show a calm, static star field without running an animation loop.
    draw(0);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', onVisibility, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });

  const effectStyle = document.createElement('style');
  effectStyle.dataset.themeEffect = 'Suasana Hati Try Holly';
  effectStyle.textContent = `
    @media (prefers-reduced-motion:no-preference) {
      body { animation: shthPageReveal .55s ease-out both; }
      .card,.panel,.stat-card,.widget,.content-card {
        transition: border-color .24s ease, box-shadow .24s ease, transform .24s ease;
      }
      .card:hover,.panel:hover,.stat-card:hover,.widget:hover,.content-card:hover {
        border-color: rgba(112,190,255,.36);
        box-shadow: 0 24px 70px rgba(0,0,0,.4), 0 0 28px rgba(90,133,255,.11);
      }
    }
    @keyframes shthPageReveal {
      from { opacity:.86; filter:saturate(.8); }
      to { opacity:1; filter:saturate(1); }
    }
  `;
  document.head.appendChild(effectStyle);

  window[runtimeKey] = {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      backdrop.remove();
      canvas.remove();
      effectStyle.remove();
      delete window[runtimeKey];
    }
  };
})();
