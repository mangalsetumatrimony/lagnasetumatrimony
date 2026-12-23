/* Glowing constellation floating particles (matched to reference demo UI) */
window.Bio = window.Bio || {};

window.Bio.particles = {
  init() {
    const canvas = window.Bio.utils.$('#fx');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (
      !ctx ||
      (navigator.connection && navigator.connection.saveData) ||
      matchMedia('(prefers-reduced-motion:reduce)').matches
    ) return;

    let W = 0;
    let H = 0;
    let particles = [];
    let mx = -999;
    let my = -999;
    const colors = ['#7B2CBF', '#9D4EDD', '#F4B400', '#5A189A'];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(90, (W * H / 13000) | 0);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.1 - Math.random() * 0.3,
        r: 1 + Math.random() * 2,
        c: colors[(Math.random() * colors.length) | 0],
      }));
    };

    resize();
    let prevW = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth !== prevW) {
        prevW = window.innerWidth;
        resize();
      }
    }, { passive: true });

    window.addEventListener('pointermove', e => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.y < -10) { a.y = H + 10; a.x = Math.random() * W; }
        if (a.x < 0 || a.x > W) a.vx *= -1;

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = ctx.shadowColor = a.c;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 110) {
            ctx.globalAlpha = (1 - dist / 110) * 0.35;
            ctx.strokeStyle = a.c;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const mouseDist = Math.hypot(a.x - mx, a.y - my);
        if (mouseDist < 110) {
          ctx.globalAlpha = (1 - mouseDist / 110) * 0.35;
          ctx.strokeStyle = a.c;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  },
};
