import React, { useEffect, useRef } from 'react';

// A short section title whose letters rise one after another when the section is
// revealed, decoding like data (random glyphs) before settling on the real letter.
// Screen readers get the plain title; words never break mid-word, and the spaces sit
// outside the inline-block words so they are never collapsed.
const GLYPHS = '01<>/{}#%&*+=ABCDEFHKLMNRSTXZ';

export default function SplitTitle({ text }) {
  const ref = useRef(null);
  let i = 0;
  const words = text.split(' ');

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    let frame = 0;
    const run = () => {
      const chars = [...el.querySelectorAll('.st-char')];
      const real = chars.map(c => c.dataset.ch);
      const start = performance.now();
      const tick = now => {
        const t = now - start;
        let busy = false;
        chars.forEach((c, k) => {
          const settle = 260 + k * 38;
          if (t < settle) { busy = true; if (Math.random() < 0.5) c.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]; }
          else if (c.textContent !== real[k]) c.textContent = real[k];
        });
        frame = busy ? requestAnimationFrame(tick) : 0;
      };
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
      el.querySelectorAll('.st-char').forEach(c => { c.textContent = c.dataset.ch; });
    };
  }, [text]);

  return (
    <h2 className="split-title" aria-label={text} ref={ref}>
      {words.map((word, w) => (
        <React.Fragment key={`${text}-${w}`}>
          <span className="st-word" aria-hidden="true">
            {[...word].map(ch => <span className="st-char" key={i} data-ch={ch} style={{ '--c': i++ }}>{ch}</span>)}
          </span>
          {w < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </h2>
  );
}
