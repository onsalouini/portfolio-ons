import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';
import { personal, projects, experience } from '../data/portfolioData';
import { navigateWithTransition } from '../viewTransition';
import { ChevronLeft, ChevronRight, Play, Download } from './Icons';
import SplitTitle from './SplitTitle';

const DURATION = 7000; // ms per slide when playing

// "Mon parcours en 5 slides": a short case study (hook, challenge, build, results, next),
// told only with facts already on the site. Prev / next / pause controls, arrow keys,
// swipe; it stops on hover and focus, and never plays by itself under reduced motion.
export default function Story() {
  const { t, tr } = useLang();
  const navigate = useNavigate();
  const nexus = projects.find(p => p.id === 'nexus-ai');
  const anypli = experience[0];
  const feats = tr(nexus.features);

  const slides = [
    { key: 'hook', kicker: t.story.s1, title: personal.name, body: tr(personal.headline), extra: tr(personal.role) },
    { key: 'challenge', kicker: t.story.s2, title: tr(nexus.title), body: tr(nexus.summary), extra: tr(nexus.context) },
    { key: 'build', kicker: t.story.s3, list: tr(anypli.points).slice(1, 3) },
    { key: 'results', kicker: t.story.s4, figures: [
      { value: tr(nexus.metric.value), label: feats[0] },
      { value: '89 %', label: feats[1] },
      { value: '39', label: feats[5] },
    ] },
    { key: 'next', kicker: t.story.s5, title: t.story.nextTitle, body: tr(personal.availability) },
  ];

  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [held, setHeld] = useState(false); // hover or focus inside
  const [visible, setVisible] = useState(false);
  const deck = useRef(null);
  const go = n => setI(n);
  const step = useCallback(d => setI(v => (v + d + slides.length) % slides.length), [slides.length]);

  // play only while on screen
  useEffect(() => {
    const el = deck.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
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
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
          onPointerDown={onDown}
          onPointerUp={onUp}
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
                <p className="slide-kicker"><span>{String(n + 1).padStart(2, '0')}</span>{s.kicker}</p>
                {s.title && <h3 className="slide-title">{s.title}</h3>}
                {s.extra && <p className="slide-extra">{s.extra}</p>}
                {s.body && <p className="slide-body">{s.body}</p>}
                {s.list && (
                  <ul className="slide-list">{s.list.map(x => <li key={x}>{x}</li>)}</ul>
                )}
                {s.figures && (
                  <dl className="slide-figures">
                    {s.figures.map(f => (
                      <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
                    ))}
                  </dl>
                )}
                {s.key === 'challenge' && (
                  <Link className="text-link" to="/projet/nexus-ai" onClick={e => navigateWithTransition(e, navigate, '/projet/nexus-ai')}>{t.projects.details}</Link>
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
            <div className="deck-dots" role="group" aria-label={t.story.goto}>
              {slides.map((s, n) => (
                <button key={s.key} type="button" aria-current={n === i ? 'true' : undefined} aria-label={`${t.story.goto} ${n + 1} : ${s.kicker}`} onClick={() => go(n)}>
                  <span>{s.kicker}</span>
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
