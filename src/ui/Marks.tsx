import css from './Marks.module.css';

/** A check and a cross that are drawn by hand, stroke by stroke, whenever they appear. */
export function Tick() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={css.mark}>
      <path pathLength="1" d="M4.5 13.2c1.9 1.3 3.2 2.9 4.4 5C11.7 12.7 15 8.5 19.8 5" />
    </svg>
  );
}

export function Cross() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={css.mark}>
      <path pathLength="1" d="M6 5.8C10 9.5 14.2 13.7 18.2 18.4" />
      <path pathLength="1" d="M18.3 5.6C14.5 9 10.3 13.5 5.9 18.3" />
    </svg>
  );
}
