import { C } from '../palette.ts';
import css from './Neighbors.module.css';

export function Sky({ w, calm }: { w: number; calm: boolean }) {
  return (
    <g className={css.sky}>
      <circle cx={w - 64} cy="14" r="25" fill={C.butterPale} />
      <circle cx={w - 54} cy="6" r="22" fill="var(--field, #8FB6F2)" />
      <g fill={C.white} opacity={calm ? 1 : 0.85}>
        <circle cx="22" cy="26" r="4" />
        <circle cx="206" cy="18" r="4" />
        <circle cx={w / 2 + 26} cy="34" r="3" />
        <circle cx="4" cy="120" r="3" />
        <circle cx={w - 4} cy="84" r="4" />
      </g>
    </g>
  );
}
