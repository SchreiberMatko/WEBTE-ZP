// The logo: a square made of matches, the last one (brown) closes it (see App.css).
// The same picture as public/favicon.svg.
function Logo() {
  return (
    <svg className="logo" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M6 8v20h20V8" fill="none" stroke="currentColor" strokeWidth="2" />
      <g className="logo__match">
        <path d="M6 8h17" strokeWidth="3" />
        <circle cx="25" cy="8" r="2.5" stroke="none" />
      </g>
    </svg>
  );
}

export default Logo;
