import React from 'react';

// A short section title whose letters fall gently into place, out of a soft blur,
// one after another when the section is revealed. Screen readers get the plain title;
// words never break mid-word, and the spaces sit outside the words so they never collapse.
export default function SplitTitle({ text }) {
  let i = 0;
  const words = text.split(' ');
  return (
    <h2 className="split-title" aria-label={text}>
      {words.map((word, w) => (
        <React.Fragment key={`${text}-${w}`}>
          <span className="st-word" aria-hidden="true">
            {[...word].map(ch => <span className="st-char" key={i} style={{ '--c': i++ }}>{ch}</span>)}
          </span>
          {w < words.length - 1 && ' '}
        </React.Fragment>
      ))}
    </h2>
  );
}
