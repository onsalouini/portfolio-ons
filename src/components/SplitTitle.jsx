import React from 'react';

// A short section title whose letters rise one after another when the
// section is revealed (.section-head[data-shown] / .reveal[data-shown]).
// Screen readers get the plain title; words never break mid-word.
// The space between words sits outside the inline-block words, so it is never collapsed.
export default function SplitTitle({ text }) {
  let i = 0;
  const words = text.split(' ');
  return (
    <h2 className="split-title" aria-label={text}>
      {words.map((word, w) => (
        <React.Fragment key={w}>
          <span className="st-word" aria-hidden="true">
            {[...word].map(ch => <span className="st-char" key={i} style={{ '--c': i++ }}>{ch}</span>)}
          </span>
          {w < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </h2>
  );
}
