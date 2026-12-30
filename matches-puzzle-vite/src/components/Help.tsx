import { useEffect, useState } from 'react';
import Icon from './Icon';
import './Help.css';

const STORAGE_KEY = 'matches-puzzle-help';

// Open on the first visit. After that it stays the way the player left it.
function loadOpen() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'hidden';
  } catch {
    return true;
  }
}

// The parts of the pictures. A match is 40 long and its middle is at 0 0.
const MATCH = (
  <>
    <path className="help__stick" d="M0-16v36" />
    <ellipse className="help__head" cy="-17" rx="3" ry="4.5" />
  </>
);
const LEFT_BUTTON = 'M7 0a7 7 0 0 0-7 7v2h7z';
const RIGHT_BUTTON = 'M7 0a7 7 0 0 1 7 7v2H7z';

// A computer mouse with one button pressed.
function Mouse({ pressed }: { pressed: string }) {
  return (
    <g className="for-mouse" transform="translate(80 36)">
      <path className="help__line" d="M7 0a7 7 0 0 1 7 7v8a7 7 0 0 1-14 0V7a7 7 0 0 1 7-7zM0 9h14M7 0v9" />
      <path d={pressed} />
    </g>
  );
}

// In each picture the pale match is where it was before, and the other one moves from there
// (see Help.css). What has "for-touch" is shown only on a touch screen, "for-mouse" only elsewhere.
const CONTROLS = [
  {
    name: 'Rotate',
    mouse: <>Click a match, or press <kbd>R</kbd> while the pointer is on it.</>,
    touch: 'Tap a match.',
    picture: (
      <>
        <g transform="translate(32 34)">
          <g className="help__before">{MATCH}</g>
          <g className="help__moving help__moving--rotate">{MATCH}</g>
          <circle className="help__finger for-touch" r="7" />
        </g>
        <path className="help__line" d="M38 7a28 28 0 0 1 12 6M50.5 7.5V13.5H44.5" />
        <Mouse pressed={LEFT_BUTTON} />
        <g className="for-mouse" transform="translate(80 10)">
          <path className="help__line" d="M0 0h14v14H0z" />
          <text x="7" y="10.5">R</text>
        </g>
      </>
    ),
  },
  {
    name: 'Move',
    mouse: 'Drag a match anywhere on the board.',
    touch: 'Drag a match with your finger.',
    picture: (
      <>
        <g className="help__before" transform="translate(16 34)">{MATCH}</g>
        <path className="help__line" d="M23 34h21M39 29l5 5-5 5" />
        <g transform="translate(53 34)">
          <g className="help__moving help__moving--drag">
            {MATCH}
            <circle className="help__finger for-touch" r="7" />
          </g>
        </g>
        {/* Two lines behind the mouse: it is moving */}
        <path className="help__line for-mouse" d="M77 44H61M77 50h-8" />
        <Mouse pressed={LEFT_BUTTON} />
      </>
    ),
  },
  {
    name: 'Put back',
    mouse: 'Right click a match to send it back to where it started.',
    touch: 'Hold your finger on a match to send it back to where it started.',
    picture: (
      <>
        <g transform="translate(54 38)">
          <g className="help__before" transform="rotate(45)">{MATCH}</g>
          <circle className="help__finger for-touch" r="7" />
          <circle className="help__line help__hold for-touch" r="11" pathLength="1" transform="rotate(-90)" />
        </g>
        <path className="help__line" d="M48 14Q36 6 25 14M25.5 7.5V14H32" />
        <g transform="translate(16 34)">
          <g className="help__moving help__moving--back">{MATCH}</g>
        </g>
        <Mouse pressed={RIGHT_BUTTON} />
      </>
    ),
  },
];

// The tab with the three controls. The player can hide it.
function Help() {
  const [open, setOpen] = useState(loadOpen);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, open ? 'open' : 'hidden');
    } catch {
      console.warn('Could not save the help tab');
    }
  }, [open]);

  return (
    <aside className={`help${open ? ' help--open' : ''}`} aria-label="How to play">
      <button
        type="button"
        className="button help__tab"
        aria-label="How to play"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="help__title">How to play</span>
        <Icon name={open ? 'close' : 'info'} />
      </button>

      {/* Always on the page, so that it can be printed when it is hidden too (print.css) */}
      <ul className="help__list" hidden={!open}>
        {CONTROLS.map(({ name, mouse, touch, picture }) => (
          <li key={name} className="help__control">
            <svg className="help__picture" viewBox="0 0 96 64" aria-hidden="true" focusable="false">
              {picture}
            </svg>
            <div>
              <strong className="help__name">{name}</strong>
              <p className="for-mouse">{mouse}</p>
              <p className="for-touch">{touch}</p>
            </div>
          </li>
        ))}
      </ul>

      {open && (
        <a className="help__more" href="#about">
          About the game and an example <Icon name="next" />
        </a>
      )}
    </aside>
  );
}

export default Help;
