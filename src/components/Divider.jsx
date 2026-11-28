import React from 'react';

// A separation band that never stops: a ribbon of light flowing along a wave,
// with a small spark riding it. Purely decorative.
const WAVE = 'M0 30 C 75 4, 150 4, 225 30 S 375 56, 450 30 S 600 4, 675 30 S 825 56, 900 30 S 1050 4, 1125 30 S 1275 56, 1350 30 S 1500 4, 1575 30 S 1725 56, 1800 30';

export default function Divider({ flip = false }) {
  return (
    <div className={`divider${flip ? ' divider--flip' : ''}`} aria-hidden="true">
      <svg className="divider__wave" viewBox="0 0 1800 60" preserveAspectRatio="none">
        <defs>
          <linearGradient id="divGrad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: 'var(--rose)', stopOpacity: 0 }} />
            <stop offset=".2" style={{ stopColor: 'var(--rose)' }} />
            <stop offset=".5" style={{ stopColor: 'var(--plum)' }} />
            <stop offset=".8" style={{ stopColor: 'var(--coral)' }} />
            <stop offset="1" style={{ stopColor: 'var(--coral)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        <path d={WAVE} className="divider__base" />
        <path d={WAVE} className="divider__flow" stroke="url(#divGrad)" />
      </svg>
      <span className="divider__spark" />
    </div>
  );
}
