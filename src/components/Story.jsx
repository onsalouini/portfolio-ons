import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { personal, education, certifications, activities } from '../data/portfolioData';
import { ChevronLeft, ChevronRight, Play, Download } from './Icons';
import SplitTitle from './SplitTitle';

const DURATION = 6500; // ms per stage

// "Mon parcours académique": five stages in order (bac, prépa, engineering school,
// certifications and projects, what comes next), playing by themselves. Every fact
// comes from the data file. Prev / next / pause, the years as a clickable timeline,
// arrow keys and swipe; it waits while the keyboard is inside it.
const split = s => { const [a, ...b] = s.split(' — '); return [a, b.join(' — ')]; };

export default function Story() {
  const { t, tr } = useLang();
  const [esprim, prepa, bac] = education;
  const [bacTitle, bacExtra] = split(tr(bac.degree));
  const [prepaTitle, prepaExtra] = split(tr(prepa.degree));
  const [engTitle, engExtra] = split(tr(esprim.degree));
  const certs = certifications.filter(c => c.featured);
  const [bal, hack] = activities;

  const slides = [
    { key: 'bac', year: '2022', kicker: t.story.s1, title: bacTitle, extra: bacExtra, body: `${tr(bac.school)}, ${bac.place}` },
    { key: 'prepa', year: '2022 – 2024', kicker: t.story.s2, title: prepaTitle, extra: prepaExtra, body: `${tr(prepa.school)}, ${prepa.place}`, note: tr(prepa.note) },
    { key: 'school', year: '2024', kicker: t.story.s3, title: engTitle, extra: engExtra, body: `${tr(esprim.school)}, ${esprim.place} · ${tr(esprim.period)}`, note: tr(esprim.note) },
    { key: 'proof', year: '2025 – 2026', kicker: t.story.s4, list: [
      ...certs.map(c => `${c.title} · ${tr(c.date)}`),
      `${tr(bal.title)} · ${tr(bal.role)}`,
      `${tr(hack.title)} · ${tr(hack.role)}`,
    ], link: bal.projectId },
    { key: 'next', year: '2027', kicker: t.story.s5, title: t.story.nextTitle, body: tr(personal.availability) },
  ];

  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false); // keyboard focus inside
  const [visible, setVisible] = useState(false);
  const deck = useRef(null);
  const step = useCallback(d => setI(v => (v + d + slides.length) % slides.length), [slides.length]);

  // play only while on screen
  useEffect(() => {
    const el = deck.current;
    if (!el || !('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = playing && !held && visible;
  useEffect(() => {
    if (!running) return undefined;
    const id = setTimeout(() => step(1), DURATION);
    return () => clearTimeout(id);
  }, [running, i, step]);

  // swipe
  const start = useRef(null);
  const onDown = e => { start.current = e.clientX; };
  const onUp = e => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };
  const onKey = e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  };

  return (
    <section className="section story-section" id="story" aria-label={t.story.title}>
      <div className="wrap">
        <div className="section-head reveal">
          <div>
            <SplitTitle text={t.story.title} />
            <p style={{ marginTop: 10 }}>{t.story.intro}</p>
          </div>
        </div>

        <div
          className="deck reveal"
          ref={deck}
          role="region"
          aria-roledescription="carousel"
          aria-label={t.story.title}
          tabIndex={0}
          onKeyDown={onKey}
          onFocus={e => { if (e.target.matches(':focus-visible')) setHeld(true); }}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
          onPointerDown={onDown}
          onPointerUp={onUp}
          data-slide={i}
        >
          <ol className="deck-progress" aria-hidden="true">
            {slides.map((s, n) => (
              <li key={s.key} data-state={n < i ? 'done' : n === i ? 'now' : 'next'} style={{ '--dur': `${DURATION}ms` }} data-running={n === i && running ? 'true' : 'false'} />
            ))}
          </ol>

          <div className="deck-stage" aria-live={running ? 'off' : 'polite'}>
            {slides.map((s, n) => (
              <article
                key={s.key}
                className={`slide slide-${s.key}`}
                aria-roledescription="slide"
                aria-label={`${n + 1} / ${slides.length}`}
                aria-hidden={n !== i}
                data-active={n === i}
              >
                <span className="slide-year" aria-hidden="true">{s.year.split(' – ').pop()}</span>
                <p className="slide-kicker"><span>{s.year}</span>{s.kicker}</p>
                {s.title && <h3 className="slide-title">{s.title}</h3>}
                {s.extra && <p className="slide-extra">{s.extra}</p>}
                {s.body && <p className="slide-body">{s.body}</p>}
                {s.note && <p className="slide-note">{s.note}</p>}
                {s.list && (
                  <ul className="slide-list">{s.list.map(x => <li key={x}>{x}</li>)}</ul>
                )}
                {s.link && (
                  <Link className="text-link" to={`/projet/${s.link}`}>{t.certs.seeProject}</Link>
                )}
                {s.key === 'next' && (
                  <div className="slide-cta">
                    <a className="btn btn-primary magnetic" href="#contact">{t.hero.contact}</a>
                    <a className="btn btn-ghost magnetic" href={personal.cv} download="CV_Ons_Alouini.pdf"><Download /> {t.hero.downloadCV}</a>
                  </div>
                )}
              </article>
            ))}
            <span className="deck-glow" aria-hidden="true" />
          </div>

          <div className="deck-controls">
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label={t.story.prev}><ChevronLeft /></button>
            <div className="deck-dots deck-years" role="group" aria-label={t.story.goto}>
              {slides.map((s, n) => (
                <button key={s.key} type="button" aria-current={n === i ? 'true' : undefined} aria-label={`${t.story.goto} ${n + 1} : ${s.kicker}, ${s.year}`} onClick={() => setI(n)}>
                  <span>{s.year}</span>
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn" onClick={() => setPlaying(p => !p)} aria-label={playing ? t.story.pause : t.story.play} aria-pressed={!playing}>
              {playing ? <PauseIcon /> : <Play />}
            </button>
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label={t.story.next}><ChevronRight /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

const PauseIcon = () => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>
);
