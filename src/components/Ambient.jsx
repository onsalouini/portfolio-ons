import React, { useEffect, useRef } from 'react';

// The page's living background: soft bokeh bubbles drifting upward, pushed by the
// scroll, stepping aside from the pointer, and linked by faint lines when close
// (a neural network in the brand's colours). The tint follows the section in view.
// One fixed canvas for the whole page; it sleeps when the tab is hidden.
const PALETTES = {
  light: {
    top: [[236, 140, 178], [214, 178, 236], [247, 196, 180]],
    experience: [[205, 160, 232], [236, 150, 186], [232, 200, 240]],
    projects: [[246, 170, 150], [236, 140, 178], [250, 205, 190]],
    skills: [[200, 150, 230], [236, 140, 178], [220, 190, 245]],
    certifications: [[232, 190, 150], [236, 150, 186], [245, 215, 190]],
    contact: [[236, 140, 178], [214, 178, 236], [247, 196, 180]],
  },
  dark: {
    top: [[242, 140, 184], [207, 166, 236], [243, 154, 134]],
    experience: [[207, 166, 236], [242, 140, 184], [190, 150, 230]],
    projects: [[243, 154, 134], [242, 140, 184], [236, 184, 152]],
    skills: [[207, 166, 236], [242, 140, 184], [170, 140, 230]],
    certifications: [[236, 184, 152], [242, 140, 184], [220, 170, 140]],
    contact: [[242, 140, 184], [207, 166, 236], [243, 154, 134]],
  },
};

const isDark = () => {
  const t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

export default function Ambient() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let w = 0, h = 0, dpr = 1, frame = 0, pts = [];
    let section = 'top';
    let mix = PALETTES.light.top.map(c => c.slice());
    const mouse = { x: -1e4, y: -1e4 };
    let lastY = window.scrollY, push = 0;

    const target = () => (isDark() ? PALETTES.dark : PALETTES.light)[section] || PALETTES.light.top;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(46, Math.max(18, (w * h) / 34000)));
      pts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        r: 2 + Math.random() * (fine ? 9 : 6),
        vx: (Math.random() - 0.5) * 0.15, vy: -0.12 - Math.random() * 0.25,
        k: i % 3, a: 0.18 + Math.random() * 0.32, tw: Math.random() * Math.PI * 2,
      }));
    };

    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (document.hidden) return;
      // ease the palette toward the section in view
      const t = target();
      for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) mix[c][j] += (t[c][j] - mix[c][j]) * 0.03;
      push *= 0.92;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.1) { p.vx += (dx / d) * 0.06; p.vy += (dy / d) * 0.06; }
        p.vx *= 0.96; p.vy = p.vy * 0.96 + (-0.18 - p.r * 0.02) * 0.04;
        p.x += p.vx; p.y += p.vy - push * (0.4 + p.r * 0.06);
        p.tw += 0.02;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
      }
      // links: a faint neural web between close bubbles
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 150) {
            const c = mix[1];
            ctx.strokeStyle = `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${(1 - d / 150) * 0.22})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      // bokeh: soft radial bubbles that breathe
      for (const p of pts) {
        const c = mix[p.k];
        const alpha = p.a * (0.75 + 0.25 * Math.sin(p.tw));
        const rr = p.r * 2.6;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
        g.addColorStop(0, `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${alpha})`);
        g.addColorStop(0.45, `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${alpha * 0.45})`);
        g.addColorStop(1, `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.fill();
      }
    };

    const onScroll = () => { const y = window.scrollY; push += Math.max(-8, Math.min(8, (y - lastY) * 0.06)); lastY = y; };
    const onMove = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -1e4; mouse.y = -1e4; };

    // which section is in view sets the tint
    const ids = ['top', 'experience', 'projects', 'skills', 'education', 'certifications', 'contact'];
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) section = e.target.id === 'education' ? 'skills' : e.target.id; });
    }, { rootMargin: '-45% 0px -45% 0px' });
    const watch = () => ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });

    resize(); watch(); loop();
    const retry = setTimeout(watch, 1500);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (fine) { window.addEventListener('pointermove', onMove, { passive: true }); document.documentElement.addEventListener('pointerleave', onLeave); }
    return () => {
      cancelAnimationFrame(frame); clearTimeout(retry); io.disconnect();
      window.removeEventListener('resize', resize); window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas className="ambient" ref={ref} aria-hidden="true" />;
}
