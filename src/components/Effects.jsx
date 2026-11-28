import React, { useEffect, useRef } from 'react';

// Arches floating in the margins, echoing the portrait's frame; they drift at
// different speeds as the page scrolls (parallax driven by --sy on <html>).
const ARCHES = [
  { top: '7%', side: 'left', size: 180, speed: 0.10, fill: false },
  { top: '19%', side: 'right', size: 120, speed: 0.22, fill: true },
  { top: '33%', side: 'left', size: 90, speed: 0.30, fill: true },
  { top: '46%', side: 'right', size: 200, speed: 0.12, fill: false },
  { top: '61%', side: 'left', size: 140, speed: 0.20, fill: false },
  { top: '74%', side: 'right', size: 100, speed: 0.28, fill: true },
  { top: '88%', side: 'left', size: 170, speed: 0.14, fill: false },
];

export function Arches() {
  return (
    <div className="arches" aria-hidden="true">
      {ARCHES.map((a, i) => (
        <span
          key={i}
          className={`arch arch--${a.side}${a.fill ? ' arch--fill' : ''}`}
          style={{ top: a.top, width: a.size, height: a.size * 1.25, '--speed': a.speed, '--i': i }}
        />
      ))}
    </div>
  );
}

// Global interaction effects: scroll value for the parallax, the lit data grid,
// a trail of little stars behind the pointer, and confetti for happy moments
// (downloading the CV, a message sent: dispatch `window.dispatchEvent(new CustomEvent('portfolio:confetti'))`).
export default function Effects() {
  const trail = useRef(null);
  const confetti = useRef(null);

  // scroll value for the parallax arches
  useEffect(() => {
    let frame = 0;
    const set = () => { frame = 0; document.documentElement.style.setProperty('--sy', String(window.scrollY)); };
    const on = () => { if (!frame) frame = requestAnimationFrame(set); };
    set();
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); if (frame) cancelAnimationFrame(frame); };
  }, []);

  // data grid: dots light up around the pointer inside [data-grid] sections
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0, ev = null;
    const apply = () => {
      frame = 0;
      const el = ev.target.closest && ev.target.closest('[data-grid]');
      document.querySelectorAll('[data-grid][data-lit]').forEach(g => { if (g !== el) g.removeAttribute('data-lit'); });
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', `${ev.clientX - r.left}px`);
      el.style.setProperty('--gy', `${ev.clientY - r.top}px`);
      el.setAttribute('data-lit', '');
    };
    const on = e => { ev = e; if (!frame) frame = requestAnimationFrame(apply); };
    document.addEventListener('pointermove', on, { passive: true });
    return () => { document.removeEventListener('pointermove', on); if (frame) cancelAnimationFrame(frame); };
  }, []);

  // a trail of small stars behind the pointer (desktop)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const box = trail.current;
    let last = 0, lx = 0, ly = 0;
    const colors = ['var(--rose)', 'var(--plum)', 'var(--coral)', 'var(--gold)'];
    const on = e => {
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lx, e.clientY - ly);
      if (now - last < 45 || dist < 14) return;
      last = now; lx = e.clientX; ly = e.clientY;
      if (box.childElementCount > 18) box.firstElementChild.remove();
      const s = document.createElement('span');
      s.className = 'star';
      const size = 6 + Math.random() * 8;
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size}px;height:${size}px;--c:${colors[(Math.random() * colors.length) | 0]};--dx:${(Math.random() - 0.5) * 30}px;--rot:${(Math.random() * 180) | 0}deg`;
      s.addEventListener('animationend', () => s.remove(), { once: true });
      box.appendChild(s);
    };
    document.addEventListener('pointermove', on, { passive: true });
    return () => document.removeEventListener('pointermove', on);
  }, []);

  // confetti: on any download link and on the "message sent" event
  useEffect(() => {
    const canvas = confetti.current;
    const ctx = canvas.getContext('2d');
    let parts = [], frame = 0;
    const palette = ['#e88aa6', '#a8326a', '#cfa6ec', '#8a4b9c', '#e9b48f', '#f8d9e4'];
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); canvas.width = window.innerWidth * d; canvas.height = window.innerHeight * d; canvas.style.width = `${window.innerWidth}px`; canvas.style.height = `${window.innerHeight}px`; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const burst = (x, y, n = 90) => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        const sp = 6 + Math.random() * 8;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4 + Math.random() * 5, c: palette[(Math.random() * palette.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, star: Math.random() < 0.3, life: 1 });
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const star = (r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.4 : r; const a = (i * Math.PI) / 4; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts = parts.filter(p => p.life > 0);
      for (const p of parts) {
        p.vy += 0.22; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.009;
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4)); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.star) star(p.r); else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      }
      frame = parts.length ? requestAnimationFrame(tick) : 0;
      if (!frame) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    const onClick = e => {
      const a = e.target.closest && e.target.closest('a[download]');
      if (a) burst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
    };
    const onEvent = () => burst(window.innerWidth / 2, window.innerHeight * 0.6, 140);
    size();
    window.addEventListener('resize', size);
    document.addEventListener('click', onClick);
    window.addEventListener('portfolio:confetti', onEvent);
    return () => { window.removeEventListener('resize', size); document.removeEventListener('click', onClick); window.removeEventListener('portfolio:confetti', onEvent); if (frame) cancelAnimationFrame(frame); };
  }, []);

  return (
    <>
      <div className="star-trail" ref={trail} aria-hidden="true" />
      <canvas className="confetti" ref={confetti} aria-hidden="true" />
    </>
  );
}
