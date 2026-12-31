import { motion } from 'motion/react';
import { C } from '../art/palette.ts';
import css from './Burst.module.css';

/** A leaf, a noodle, a drop of tomato. */
const SHAPES = [
  <path key="leaf" d="M-9 5C-8-6 2-10 10-7 9 4 1 9-9 5z" fill={C.leaf} />,
  <path
    key="noodle"
    d="M-8 3c3-9 7-7 8-1s6 6 8-3"
    fill="none"
    stroke={C.butter}
    strokeWidth="5"
    strokeLinecap="round"
  />,
  <circle key="tomato" r="4.5" fill={C.tomato} />,
];

const PIECES = Array.from({ length: 14 }, (_, index) => {
  // Spread like a fan, with a little disorder that is the same every time.
  const angle = Math.PI * (1.08 + (index / 13) * 0.84);
  const reach = 74 + ((index * 53) % 47);
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, turn: ((index * 97) % 420) - 210, shape: index % 3 };
});

/** A pinch of herbs thrown in the air for a right answer. Fills its parent and starts from the middle. */
export function Burst({ delay = 0 }: { delay?: number }) {
  return (
    <svg viewBox="-150 -150 300 300" aria-hidden="true" className={css.burst}>
      {PIECES.map(({ x, y, turn, shape }) => (
        <motion.g
          key={turn}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{
            x: [0, x * 0.8, x],
            y: [0, y, y + 96],
            rotate: [0, turn],
            scale: [0, 1.15, 0.9],
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.95, times: [0, 0.38, 1], ease: ['easeOut', 'easeIn'], delay }}
        >
          {SHAPES[shape]}
        </motion.g>
      ))}
    </svg>
  );
}
