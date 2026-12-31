import { motion } from 'motion/react';
import { useId } from 'react';
import { C } from '../palette.ts';
import css from './Neighbors.module.css';

function Car({ color, deep }: { color: string; deep: string }) {
  return (
    <g>
      <ellipse cy="1" rx="78" ry="6" fill={C.ink} opacity=".18" />
      <path d="M-48-44l14-26c2-4 6-6 10-6h48c4 0 8 2 10 6l14 26z" fill={deep} />
      <path d="M-34-46l10-20h48l10 20z" fill={C.icePale} />
      <path d="M-68-10v-22c0-8 6-14 14-14H54c8 0 14 6 14 14v22c0 4-3 6-6 6H-62c-3 0-6-2-6-6z" fill={color} />
      <rect x="-22" y="-26" width="44" height="12" rx="4" fill={C.white} />
      <circle cx="-50" cy="-28" r="8" fill={C.butterPale} />
      <circle cx="50" cy="-28" r="8" fill={C.butterPale} />
      <rect x="-62" y="-6" width="24" height="10" rx="4" fill={C.ink} />
      <rect x="38" y="-6" width="24" height="10" rx="4" fill={C.ink} />
    </g>
  );
}

/** The red car leaves, the door goes up, and the tenant's own car can finally come out. */
export function Garage({ calm, active, fuss }: { calm: boolean; active: boolean; fuss: number }) {
  const clip = useId();
  const drive = { type: 'spring', stiffness: 38, damping: 11 } as const;
  return (
    <g transform="translate(266 470)">
      <clipPath id={clip}>
        <rect width="160" height="174" />
      </clipPath>
      {active && <rect className={css.pulse} x="-19" y="-19" width="198" height="196" rx="20" fill={C.butter} />}
      <path d="M-11 174V-1a10 10 0 0 1 10-10h162a10 10 0 0 1 10 10v175z" fill={C.white} />
      <g clipPath={`url(#${clip})`}>
        <rect width="160" height="174" fill={C.night} />
        <motion.g
          initial={false}
          animate={{ y: calm ? 0 : 6, scale: calm ? 1 : 0.94 }}
          transition={{ ...drive, delay: calm ? 1 : 0 }}
        >
          <g transform="translate(80 150) scale(.82)">
            <Car color={C.teal} deep={C.tealDeep} />
            <motion.g
              initial={false}
              animate={{ opacity: calm ? [0, 0, 0.75, 0.1, 0.75, 0] : 0 }}
              transition={{ duration: 2.2, times: [0, 0.6, 0.66, 0.74, 0.8, 1] }}
              fill={C.butterPale}
            >
              <circle cx="-50" cy="-28" r="20" />
              <circle cx="50" cy="-28" r="20" />
            </motion.g>
          </g>
        </motion.g>
        <path d="M0 154h160v20H0z" fill={C.steelDeep} />
        <motion.g
          initial={false}
          animate={{ y: calm ? -148 : 0 }}
          transition={{ duration: 0.9, delay: calm ? 0.55 : 0, ease: [0.5, 0, 0.2, 1] }}
        >
          <rect width="160" height="174" fill={C.ice} />
          <path d="M0 28h160M0 56h160M0 84h160M0 112h160M0 140h160M0 172h160" stroke={C.iceDeep} strokeWidth="3" />
          <g transform="translate(80 50)">
            <circle r="24" fill={C.white} />
            <circle r="18" fill="none" stroke={C.tomato} strokeWidth="7" />
            <path d="M-13-13l26 26" stroke={C.tomato} strokeWidth="7" />
          </g>
        </motion.g>
        <motion.g
          initial={false}
          animate={{ x: calm ? [0, -9, 230] : 0 }}
          transition={{ duration: 0.85, times: [0, 0.22, 1], ease: ['easeOut', [0.6, 0, 0.9, 0.6]] }}
        >
          <g key={fuss} transform="translate(74 172)" className={active && fuss > 0 ? css.honk : undefined}>
            <Car color={C.tomato} deep={C.tomatoDeep} />
          </g>
        </motion.g>
      </g>
    </g>
  );
}
