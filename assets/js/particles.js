/* ============================================
   PARTÍCULAS - tema preto
   ============================================ */
(function () {
  const canvas = document.getElementById('particles-canvas');
  const ctx = canvas.getContext('2d');
  let W = window.innerWidth, H = window.innerHeight;
  canvas.width = W; canvas.height = H;

  // Tons de cinza/branco para combinar com o tema preto
  const COLORS = [
    'rgba(255,255,255,VAL)',
    'rgba(180,180,180,VAL)',
    'rgba(120,120,120,VAL)',
    'rgba(80,80,80,VAL)',
  ];

  const COUNT = Math.min(60, Math.floor((W * H) / 14000));

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.size = Math.random() * 1.5 + 0.4;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = -(Math.random() * 0.5 + 0.15);
      this.opacity = Math.random() * 0.35 + 0.05;
      this.maxOp = this.opacity;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.life = 0;
      this.maxLife = Math.random() * 350 + 200;
      this.tw = Math.random() > 0.5;
      this.twS = Math.random() * 0.04 + 0.01;
      this.twO = Math.random() * Math.PI * 2;
    }
    update(f) {
      this.x += this.speedX; this.y += this.speedY; this.life++;
      if (this.tw) this.opacity = this.maxOp * (0.4 + 0.6 * Math.sin(f * this.twS + this.twO));
      if (this.life > this.maxLife * 0.8)
        this.opacity = this.maxOp * (1 - (this.life - this.maxLife * 0.8) / (this.maxLife * 0.2));
      if (this.life >= this.maxLife || this.y < -10 || this.x < -10 || this.x > W + 10) this.reset();
    }
    draw() {
      const c = this.color.replace('VAL', this.opacity.toFixed(3));
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.shadowColor = c;
      ctx.shadowBlur = this.size * 2;
      ctx.fill();
      ctx.restore();
    }
  }

  class Star {
    constructor() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.size = Math.random() * 0.9 + 0.2;
      this.op = Math.random() * 0.25 + 0.03;
      this.twS = Math.random() * 0.015 + 0.004;
      this.twO = Math.random() * Math.PI * 2;
    }
    draw(f) {
      const o = this.op * (0.5 + 0.5 * Math.sin(f * this.twS + this.twO));
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${o.toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }
  }

  const STAR_COUNT = Math.min(100, Math.floor((W * H) / 9000));
  const particles = Array.from({ length: COUNT }, () => new Particle());
  const stars = Array.from({ length: STAR_COUNT }, () => new Star());
  let frame = 0, animId;

  function animate() {
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => s.draw(frame));

    // Conexões sutis
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 90) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(255,255,255,${((1 - dist / 90) * 0.05).toFixed(3)})`;
          ctx.lineWidth = 0.4;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    particles.forEach(p => { p.update(frame); p.draw(); });
    frame++;
    animId = requestAnimationFrame(animate);
  }

  animate();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
    }, 200);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animId);
    else animate();
  });
})();
