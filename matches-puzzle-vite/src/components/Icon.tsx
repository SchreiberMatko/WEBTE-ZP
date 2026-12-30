// Small line icons, all drawn the same way: 16×16, 1.5px stroke in the text colour.
const PATHS = {
  check: 'm3 8.5 3 3 7-7',
  reset: 'M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2v3.5H6',
  hint: 'M5.5 10.5a4.5 4.5 0 1 1 5 0v1.5h-5zM6.5 14.5h3',
  solution: 'M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8zM8 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  record: 'M8 3.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z',
  stop: 'M4 4h8v8H4z',
  next: 'M2.5 8h11M9 3.5 13.5 8 9 12.5',
  back: 'M13.5 8h-11M7 3.5 2.5 8 7 12.5',
  info: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 7.25v4M8 4.75v1.5',
  close: 'm3.5 3.5 9 9M12.5 3.5l-9 9',
  download: 'M8 2v8.5M4.5 7 8 10.5 11.5 7M3 13.5h10',
};

function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className={`icon icon--${name}`} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export default Icon;
