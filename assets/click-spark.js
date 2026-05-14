(() => {
  // --- KONFIG --- (kan justeres)
  const CONFIG = {
    sparkColor: '#D4AF37',   // farge på gnister
    sparkSize: 10,           // linjelengde ved start (px)
    sparkRadius: 15,         // hvor langt de reiser (px)
    sparkCount: 8,           // antall gnister per klikk
    duration: 400,           // ms
    easing: 'ease-out',      // 'linear' | 'ease-in' | 'ease-in-out' | 'ease-out'
    extraScale: 1.0          // multipliserer radius
  };

  // Hopp over i temaredigerings-modus
  if (window.Shopify && Shopify.designMode) return;

  // Lag et overlay-canvas som dekker hele vinduet
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '999999'
  });
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(canvas);
    resize();
    requestAnimationFrame(loop);
  });

  const sparks = [];
  let rafId;

  // Easing-funksjoner
  const ease = (t) => {
    switch (CONFIG.easing) {
      case 'linear': return t;
      case 'ease-in': return t * t;
      case 'ease-in-out': return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      default: return t * (2 - t); // ease-out
    }
  };

  // Resize håndtering
  function resize() {
    canvas.width  = window.innerWidth  * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  window.addEventListener('resize', () => {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 120);
  });

  // Tegneløkka
  function loop(ts) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const now = performance.now();

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const elapsed = now - s.start;
      if (elapsed >= CONFIG.duration) {
        sparks.splice(i, 1);
        continue;
      }

      const p = elapsed / CONFIG.duration;
      const k = ease(p);
      const dist = k * CONFIG.sparkRadius * CONFIG.extraScale;
      const len = CONFIG.sparkSize * (1 - k);

      const x1 = s.x + dist * Math.cos(s.a);
      const y1 = s.y + dist * Math.sin(s.a);
      const x2 = s.x + (dist + len) * Math.cos(s.a);
      const y2 = s.y + (dist + len) * Math.sin(s.a);

      ctx.strokeStyle = CONFIG.sparkColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    rafId = requestAnimationFrame(loop);
  }

  // Klikk-håndtering (venstreklikk)
  function onClick(e) {
    if (e.button !== 0) return;
    const x = e.clientX;
    const y = e.clientY;
    const start = performance.now();
    for (let i = 0; i < CONFIG.sparkCount; i++) {
      sparks.push({
        x, y,
        a: (2 * Math.PI * i) / CONFIG.sparkCount,
        start
      });
    }
  }
  document.addEventListener('click', onClick, { passive: true });

  // Rydd opp om siden bytter
  window.addEventListener('pagehide', () => cancelAnimationFrame(rafId));
})();
