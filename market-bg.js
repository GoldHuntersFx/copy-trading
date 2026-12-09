(() => {
  const canvas = document.getElementById('market-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, candles = [], dpr = 1, frame = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.ceil(width / 34) + 8;
    candles = [];
    let price = height * 0.56;
    for (let i = 0; i < count; i++) {
      price += (Math.random() - 0.47) * 24;
      candles.push({
        x: i * 34 - 30, y: price,
        body: 9 + Math.random() * 20,
        wick: 10 + Math.random() * 23,
        up: Math.random() > .46,
        speed: .10 + Math.random() * .16,
        alpha: .12 + Math.random() * .20
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const line = ctx.createLinearGradient(0, height * .15, width, height * .85);
    line.addColorStop(0, 'rgba(25,150,210,0)');
    line.addColorStop(.5, 'rgba(25,150,210,.08)');
    line.addColorStop(1, 'rgba(25,150,210,0)');
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height * .72);
    ctx.bezierCurveTo(width * .32, height * .62, width * .62, height * .42, width, height * .34);
    ctx.stroke();

    for (const c of candles) {
      const drift = reduceMotion ? 0 : Math.sin(frame * c.speed * .025 + c.x * .01) * 4;
      const y = c.y + drift;
      const color = c.up ? `rgba(27,174,238,${c.alpha})` : `rgba(166,190,207,${c.alpha * .78})`;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(c.x + 5, y - c.wick);
      ctx.lineTo(c.x + 5, y + c.body + c.wick * .35);
      ctx.stroke();
      ctx.fillRect(c.x, c.up ? y : y - c.body, 10, c.body);
      ctx.fillStyle = c.up ? `rgba(38,190,255,${c.alpha * .18})` : `rgba(166,190,207,${c.alpha * .12})`;
      ctx.fillRect(c.x - 2, c.up ? y : y - c.body, 14, c.body);
    }
    if (!reduceMotion) frame++;
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  if (!reduceMotion) {
    // Restart animation after resize without adding multiple animation loops.
    window.addEventListener('resize', () => { frame = 0; }, { passive: true });
  }
})();
