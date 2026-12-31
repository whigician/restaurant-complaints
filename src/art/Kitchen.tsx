import { motion } from 'motion/react';
import { useState } from 'react';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle } from '../motion/springs.ts';
import { PlateSide } from './Food.tsx';
import css from './Kitchen.module.css';
import { C } from './palette.ts';

/** A heat lamp over the pass, with the light it throws. It is turned up when an order is right. */
export function HeatLamp({ order, bright }: { order: number; bright: boolean }) {
  const at = useEntrance(0.08, (order + 0.5) / 4);
  return (
    <motion.svg
      viewBox="0 0 160 200"
      aria-hidden="true"
      className={css.lamp}
      initial={{ y: '-90%' }}
      animate={{ y: 0 }}
      transition={{ ...settle, delay: at(0) }}
    >
      <g className={css.sway} style={{ animationDelay: `${order * -1.3}s` }}>
        <motion.path
          d="M58 78L-30 260h220L102 78z"
          fill={C.butter}
          initial={{ opacity: 0 }}
          animate={{ opacity: bright ? 0.34 : 0.16 }}
          transition={{ duration: 0.35, delay: bright ? order * 0.07 : 0 }}
        />
        <path d="M80 0v26" stroke={C.ink} strokeWidth="6" />
        <path d="M64 24h32l6 14H58z" fill={C.ink} />
        <path d="M34 82c0-28 20-46 46-46s46 18 46 46z" fill={C.butterDeep} />
        <path d="M50 70c3-11 10-19 20-22" stroke={C.pastaLight} strokeWidth="6" strokeLinecap="round" fill="none" />
        <rect x="28" y="78" width="104" height="9" rx="4.5" fill={C.ink} />
        <path d="M56 87a24 15 0 0 0 48 0z" fill={C.butterPale} />
      </g>
    </motion.svg>
  );
}

/** The service bell. It is pressed to check an order, and rings every time. */
export function ServiceBell({ rings }: { rings: number }) {
  return (
    <svg viewBox="0 0 160 112" aria-hidden="true" className={css.bell}>
      {rings > 0 && (
        <g
          key={`waves-${rings}`}
          className={css.waves}
          fill="none"
          stroke={C.butter}
          strokeWidth="7"
          strokeLinecap="round"
        >
          <path d="M22 30a74 74 0 0 0-14 26M138 30a74 74 0 0 1 14 26" />
          <path d="M4 12a104 104 0 0 0-20 38M156 12a104 104 0 0 1 20 38" />
        </g>
      )}
      <g key={rings} className={rings > 0 ? css.ringing : undefined}>
        <g className={css.plunger}>
          <rect x="72" y="8" width="16" height="24" fill={C.steelDeep} />
          <rect x="58" y="0" width="44" height="13" rx="6.5" fill={C.white} />
        </g>
        <path d="M18 88c0-36 28-62 62-62s62 26 62 62z" fill={C.butterDeep} />
        <path d="M36 78c4-20 16-33 32-38" stroke={C.pastaLight} strokeWidth="9" strokeLinecap="round" fill="none" />
      </g>
      <rect x="4" y="86" width="152" height="16" rx="8" fill={C.ink} />
      <rect x="20" y="102" width="120" height="10" rx="5" fill="#45284F" />
    </svg>
  );
}

/** One plate goes out for every finished sentence, under a cover that is lifted at the last moment. */
export function PassPlate({ filled, fresh }: { filled: boolean; fresh: boolean }) {
  // Plates that were already out when the slide opened keep still.
  const [early] = useState(filled);
  return (
    <svg viewBox="-92 -116 184 128" aria-hidden="true" className={css.plate}>
      {filled ? (
        <g className={early ? undefined : css.serve}>
          <PlateSide hot />
          {!early && fresh && (
            <g className={css.cover}>
              <path d="M-74-14c0-46 32-76 74-76s74 30 74 76z" fill={C.steelDeep} />
              <path d="M-54-24c4-26 18-44 38-52" stroke={C.white} strokeWidth="8" strokeLinecap="round" fill="none" />
              <rect x="-82" y="-19" width="164" height="10" rx="5" fill={C.steel} />
              <circle cy="-97" r="9" fill={C.steel} />
            </g>
          )}
        </g>
      ) : (
        <g>
          <ellipse cy="3" rx="78" ry="11" fill={C.ink} opacity=".2" />
          <path d="M-82-12h164c-6 12-26 16-44 16h-76c-18 0-38-4-44-16z" fill="#9FB2BD" />
          <ellipse cy="-12" rx="82" ry="13" fill={C.white} />
          <ellipse cy="-12.5" rx="57" ry="7.5" fill={C.steel} />
        </g>
      )}
    </svg>
  );
}
