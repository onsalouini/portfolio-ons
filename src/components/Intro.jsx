import React, { useCallback, useEffect, useState } from 'react';
import { useLang } from '../context/LanguageContext';
import logo from '../assets/logo-welcome.png';

// Welcome screen: the AO logo is revealed with a light sweep and a loading line,
// then the screen parts like two curtains onto the portfolio.
// Once per visit, home page only (index.html decides before the first paint with the
// class "intro", so the hero waits for it). "Entrer" skips it; Escape too.
let played = false;
const HOLD = 2300;   // logo on screen before opening
const OPEN = 1000;   // curtains parting

export default function Intro() {
  const { lang } = useLang();
  const [phase, setPhase] = useState(() => (!played && document.documentElement.classList.contains('intro') ? 'in' : 'done'));

  const open = useCallback(() => setPhase(p => (p === 'in' ? 'open' : p)), []);

  useEffect(() => {
    if (phase !== 'in') return undefined;
    played = true;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(open, HOLD);
    const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter') open(); };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); };
  }, [phase, open]);

  useEffect(() => {
    if (phase !== 'open') return undefined;
    document.body.style.overflow = '';
    // the hero's entrance starts now
    document.documentElement.classList.add('intro-open');
    const t = setTimeout(() => {
      setPhase('done');
      document.documentElement.classList.remove('intro', 'intro-open');
    }, OPEN);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'done') return null;
  return (
    <div className="welcome" data-phase={phase} role="dialog" aria-label={lang === 'fr' ? 'Bienvenue' : 'Welcome'}>
      <span className="welcome__panel welcome__panel--l" aria-hidden="true" />
      <span className="welcome__panel welcome__panel--r" aria-hidden="true" />
      <span className="welcome__glow welcome__glow--a" aria-hidden="true" />
      <span className="welcome__glow welcome__glow--b" aria-hidden="true" />
      <div className="welcome__center">
        <p className="welcome__hello">{lang === 'fr' ? 'Bienvenue' : 'Welcome'}</p>
        <div className="welcome__logo">
          <img src={logo} alt="Ons Alouini, Data & AI Engineer" width="900" height="597" />
          <span className="welcome__shine" aria-hidden="true" />
        </div>
        <span className="welcome__bar" aria-hidden="true"><span /></span>
        <button type="button" className="welcome__skip" onClick={open}>
          {lang === 'fr' ? 'Entrer' : 'Enter'}
        </button>
      </div>
    </div>
  );
}
