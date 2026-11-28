import React, { useEffect, useRef, useState } from 'react';
import { useLang } from '../context/LanguageContext';

// A model training replay: the commands type themselves, the epochs scroll and
// the ROC-AUC climbs to the real result of NEXUS AI's financial-health model (0.932).
// The intermediate epochs are an illustrative replay, said so in the caption.
const EPOCHS = [
  [1, 0.612, 0.781], [5, 0.471, 0.842], [10, 0.389, 0.878], [20, 0.297, 0.905], [30, 0.243, 0.921], [40, 0.214, 0.932],
];

export default function Terminal() {
  const { t, lang } = useLang();
  const box = useRef(null);
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [run, setRun] = useState(false);

  const cmd1 = 'python train.py --model xgboost --task financial_health';
  const cmd2 = 'python serve.py --api fastapi --explain shap';
  // steps: 0 typing cmd1, 1..6 epochs, 7 result, 8 typing cmd2, 9 served, then pause and loop
  const total = 10;

  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) { setRun(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setRun(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!run) return undefined;
    const typing = step === 0 ? cmd1 : step === 8 ? cmd2 : null;
    if (typing && typed < typing.length) {
      const id = setTimeout(() => setTyped(n => n + 1), 28);
      return () => clearTimeout(id);
    }
    const wait = step >= total - 1 ? 5200 : typing ? 400 : step === 7 ? 900 : 520;
    const id = setTimeout(() => {
      if (step >= total - 1) { setStep(0); setTyped(0); } else { setStep(s => s + 1); setTyped(0); }
    }, wait);
    return () => clearTimeout(id);
  }, [run, step, typed]);

  const epochsShown = Math.max(0, Math.min(EPOCHS.length, step >= 1 ? step : 0));
  const auc = epochsShown ? EPOCHS[epochsShown - 1][2] : 0;
  const fmt = n => (lang === 'fr' ? n.toFixed(3).replace('.', ',') : n.toFixed(3));

  return (
    <section className="term-section" aria-label={t.term.label}>
      <div className="wrap term-wrap">
        <div className="term-copy reveal">
          <h2 className="term-title">{t.term.title}</h2>
          <p>{t.term.text}</p>
          <p className="term-note">{t.term.note}</p>
        </div>
        <figure className="term reveal" ref={box}>
          <div className="term-bar" aria-hidden="true">
            <span className="term-dots"><i /><i /><i /></span>
            <span className="term-path">nexus-ai / models / financial_health</span>
          </div>
          <div className="term-body" aria-hidden="true">
            <p className="term-cmd"><b>$</b> {step === 0 ? cmd1.slice(0, typed) : cmd1}{step === 0 && <span className="term-caret" />}</p>
            {EPOCHS.slice(0, epochsShown).map(([e, loss, a]) => (
              <p key={e} className="term-line">
                <span>epoch {String(e).padStart(2, '0')}/40</span>
                <span>loss {fmt(loss)}</span>
                <span>roc_auc <b>{fmt(a)}</b></span>
              </p>
            ))}
            {step >= 1 && (
              <div className="term-meter"><span style={{ transform: `scaleX(${auc ? (auc - 0.5) / 0.5 : 0})` }} /><em>{auc ? fmt(auc) : ''}</em></div>
            )}
            {step >= 7 && <p className="term-ok">✓ {t.term.done}</p>}
            {step >= 8 && <p className="term-cmd"><b>$</b> {step === 8 ? cmd2.slice(0, typed) : cmd2}{step === 8 && <span className="term-caret" />}</p>}
            {step >= 9 && <p className="term-ok">✓ {t.term.served} <span className="term-caret" /></p>}
          </div>
          <figcaption className="sr-only">{t.term.note}</figcaption>
        </figure>
      </div>
    </section>
  );
}
