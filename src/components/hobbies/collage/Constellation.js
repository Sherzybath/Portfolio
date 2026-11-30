import React, { useEffect, useRef } from 'react';

// Drifting dots that join with faint lines when they pass close to each other (the moving
// "constellation" behind Grit's collage). Near the cursor the dots are drawn in, gather round it
// and link up to it; when the cursor leaves they ease back to drifting. Fixed behind the page;
// pauses when the tab is hidden and draws a single still frame for reduced motion.
const LINK = 150; // px: dots closer than this join up
const MOUSE_R = 210; // px: the cursor's pull radius
const PULL = 0.018; // how hard the cursor draws dots in
const HOLD = 46; // px: dots stop being pulled inside this ring, so they gather round, not on, it
const CRUISE = 0.35; // normal drift speed

const Constellation = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;
    const mouse = { x: 0, y: 0, on: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 700 ? 40 : 90;
      dots = Array.from({ length: count }, () => {
        const a = Math.random() * Math.PI * 2;
        const s = CRUISE * (0.3 + Math.random() * 0.7);
        return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: 0.8 + Math.random() * 1.8 };
      });
    };

    const line = (ax, ay, bx, by, alpha, width) => {
      ctx.strokeStyle = `rgba(235, 232, 226, ${alpha.toFixed(3)})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) line(a.x, a.y, b.x, b.y, (1 - d / LINK) * 0.28, 0.7);
        }
        if (mouse.on) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < MOUSE_R) line(a.x, a.y, mouse.x, mouse.y, (1 - d / MOUSE_R) * 0.55, 0.9);
        }
      }
      dots.forEach((p) => {
        const near = mouse.on && Math.hypot(p.x - mouse.x, p.y - mouse.y) < MOUSE_R;
        ctx.fillStyle = near ? 'rgba(242, 239, 232, 0.85)' : 'rgba(235, 232, 226, 0.45)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, near ? p.r * 1.3 : p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const step = () => {
      dots.forEach((p) => {
        if (mouse.on) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < MOUSE_R && d > HOLD) {
            const f = PULL * (1 - d / MOUSE_R);
            p.vx += dx * f * 0.05;
            p.vy += dy * f * 0.05;
          } else if (d <= HOLD && d > 0) {
            // too close: nudge outwards so they ring the cursor instead of piling on it
            p.vx -= (dx / d) * 0.04;
            p.vy -= (dy / d) * 0.04;
          }
        }
        // ease back towards normal drift speed
        const sp = Math.hypot(p.vx, p.vy);
        const target = CRUISE * 0.65;
        if (sp > 0) {
          const k = sp > target ? 0.97 : 1.01;
          p.vx *= k;
          p.vy *= k;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;
      });
      draw();
      raf = requestAnimationFrame(step);
    };

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType !== 'touch'; };
    const onLeave = () => { mouse.on = false; };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(step);
    };

    resize();
    if (reduce) draw();
    else raf = requestAnimationFrame(step);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className='cConstellation' aria-hidden='true' />;
};

export default Constellation;
