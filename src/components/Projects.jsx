import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { navigateWithTransition } from '../viewTransition';
import { useLang } from '../context/LanguageContext';
import { projects, domains } from '../data/portfolioData';
import ProjectCover from './ProjectCover';
import { GitHub } from './Icons';
import SplitTitle from './SplitTitle';

export default function Projects() {
  const { t, tr } = useLang();
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();
  const go = to => e => navigateWithTransition(e, navigate, to, e.currentTarget.closest('.proj')?.querySelector('.cover'));

  const featured = projects.filter(p => p.metric);
  const others = projects.filter(p => !p.metric);
  const shown = featured.filter(p => filter === 'all' || p.domains.includes(filter));
  const shownOthers = filter === 'all' || filter === 'web' ? others : [];

  return (
    <section className="section" id="projects" data-grid="">
      <div className="wrap">
        <div className="section-head reveal">
          <div>
            <SplitTitle text={t.projects.title} />
            <p style={{ marginTop: 10 }}>{t.projects.intro}</p>
          </div>
          <div className="filters" role="group" aria-label={t.projects.filterLabel}>
            {Object.keys(domains).map(key => (
              <button key={key} type="button" className="chip" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {tr(domains[key])}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="empty">{t.projects.empty}</p>
        ) : (
          <ul className="proj-grid">
            {shown.map((p, i) => (
              <li key={p.id} className={`tile lift proj tilt reveal acc-${p.domains[0]}${i === 0 && filter === 'all' ? ' wide' : ''}`}>
                <div className="flip" style={p.brand ? { '--b1': p.brand[0], '--b2': p.brand[1], '--ba': p.brand[2] } : undefined}>
                  <div className="flip__inner">
                    <div className="flip__front">
                      <ProjectCover domain={p.domains[0]} title={tr(p.title)} context={tr(p.context)} logo={p.logo} brand={p.brand} tagline={p.tagline && tr(p.tagline)} />
                    </div>
                    <div className="flip__back" aria-hidden="true">
                      <p className="flip__metric"><b>{tr(p.metric.value)}</b><span>{tr(p.metric.label)}</span></p>
                      <ul>{(tr(p.features) || []).slice(0, 3).map(f => <li key={f}>{f}</li>)}</ul>
                    </div>
                  </div>
                </div>
                <div className="proj-body">
                  <p className="result"><b>{tr(p.metric.value)}</b>{tr(p.metric.label)}</p>
                  <p>{tr(p.summary)}</p>
                  <ul className="tags">{p.tech.slice(0, 6).map(x => <li key={x}>{x}</li>)}</ul>
                  <div className="proj-links">
                    <Link className="text-link stretch" to={`/projet/${p.id}`} onClick={go(`/projet/${p.id}`)}>{t.projects.details}</Link>
                    {p.github && (
                      <a className="text-link" href={p.github} target="_blank" rel="noreferrer"><GitHub /> {t.projects.code}</a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {shownOthers.length > 0 && (
          <div className="others reveal">
            <h3>{t.projects.others}</h3>
            <ul>
              {shownOthers.map(p => (
                <li key={p.id}>
                  {p.description && p.tech.length ? (
                    <Link to={`/projet/${p.id}`} onClick={go(`/projet/${p.id}`)}><strong>{tr(p.title)}</strong><p>{tr(p.summary)}</p></Link>
                  ) : (
                    <><strong>{tr(p.title)}</strong><p>{tr(p.summary)}</p></>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
