(() => {
  const canvas = document.getElementById('market-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, candles = [], dpr = 1, frame = 0, raf = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = width < 600 ? 29 : 37;
    const count = Math.ceil(width / gap) + 5;
    candles = [];
    let price = height * 0.53;
    for (let i = 0; i < count; i++) {
      price += (Math.random() - 0.49) * (height < 600 ? 23 : 31);
      candles.push({
        x: i * gap - 18, baseY: Math.max(28, Math.min(height - 28, price)),
        body: 7 + Math.random() * 18, wick: 9 + Math.random() * 25,
        phase: Math.random() * Math.PI * 2, speed: 0.012 + Math.random() * 0.014,
        drift: 5 + Math.random() * 12, up: Math.random() > 0.46,
        alpha: 0.11 + Math.random() * 0.16
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const line = ctx.createLinearGradient(0, 0, width, height);
    line.addColorStop(0, 'rgba(25,150,210,0)');
    line.addColorStop(0.5, 'rgba(25,150,210,.10)');
    line.addColorStop(1, 'rgba(25,150,210,0)');
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.68);
    ctx.bezierCurveTo(width * 0.28, height * 0.56, width * 0.66, height * 0.47, width, height * 0.31);
    ctx.stroke();
    for (const c of candles) {
      const movement = reduceMotion ? 0 : Math.sin(frame * c.speed + c.phase) * c.drift;
      const y = c.baseY + movement;
      const color = c.up ? `rgba(24,174,245,${c.alpha})` : `rgba(166,194,215,${c.alpha * 0.78})`;
      const top = c.up ? y - c.body * 0.25 : y - c.body;
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.15;
      ctx.beginPath(); ctx.moveTo(c.x + 5, y - c.wick); ctx.lineTo(c.x + 5, y + c.wick); ctx.stroke();
      ctx.fillRect(c.x, top, 10, c.body);
      ctx.fillStyle = c.up ? `rgba(35,190,255,${c.alpha * 0.22})` : `rgba(166,194,215,${c.alpha * 0.14})`;
      ctx.fillRect(c.x - 2, top, 14, c.body);
    }
    if (!reduceMotion) { frame++; raf = requestAnimationFrame(draw); }
  }

  resize(); draw();
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); draw(); }, { passive: true });

  // Soft blue cursor glow with a smooth trailing movement.
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const glow = document.querySelector('.cursor-glow');
    if (glow) {
      let tx = -120, ty = -120, x = tx, y = ty;
      function move(e) { tx = e.clientX; ty = e.clientY; glow.classList.add('is-visible'); }
      function leave() { glow.classList.remove('is-visible'); }
      function follow() {
        x += (tx - x) * 0.16; y += (ty - y) * 0.16;
        glow.style.transform = `translate3d(${x - 115}px, ${y - 115}px, 0)`;
        requestAnimationFrame(follow);
      }
      window.addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      document.addEventListener('pointerdown', () => glow.classList.add('is-pressed'));
      document.addEventListener('pointerup', () => glow.classList.remove('is-pressed'));
      follow();
    }
  }
})();
