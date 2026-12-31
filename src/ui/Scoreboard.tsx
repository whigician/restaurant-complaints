import { Check, Timer, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { Activity } from '../lib/Progress.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle } from '../motion/springs.ts';
import { Roll } from './Roll.tsx';
import css from './Scoreboard.module.css';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** The reader's Progress / Correct / Mistakes / Time panel, in one line. */
export function Scoreboard({ activity }: { activity: Activity }) {
  const at = useEntrance(0.07, 0.85);
  const cells: { label: string; value: string | number; icon: ReactNode; look?: string }[] = [
    {
      label: 'Progress',
      value: `${activity.solved.size}/${activity.total}`,
      icon: <Ring part={activity.solved.size / activity.total} />,
    },
    { label: 'Correct', value: activity.correct, icon: <Check />, look: css.correct },
    { label: 'Mistakes', value: activity.mistakes, icon: <X />, look: css.mistakes },
    { label: 'Time', value: clock(activity.seconds), icon: <Timer /> },
  ];
  return (
    <div className={css.room}>
      <motion.dl
        className={css.board}
        initial={{ y: '-180%', rotate: 4 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ ...settle, delay: at(0) }}
      >
        {cells.map(({ label, value, icon, look }) => (
          <div key={label} className={look ? `${css.cell} ${look}` : css.cell}>
            {/* The key restarts the hop when the number changes. The clock just runs. */}
            <span key={label === 'Time' ? 'time' : value} className={css.icon} aria-hidden="true">
              {icon}
            </span>
            <dt>{label}</dt>
            <dd>{label === 'Time' ? value : <Roll>{value}</Roll>}</dd>
          </div>
        ))}
      </motion.dl>
    </div>
  );
}

/** How far along, as a ring that fills up. */
function Ring({ part }: { part: number }) {
  return (
    <svg viewBox="0 0 24 24" className={css.ring}>
      <circle cx="12" cy="12" r="8.5" />
      <motion.circle cx="12" cy="12" r="8.5" initial={false} animate={{ pathLength: part }} transition={settle} />
    </svg>
  );
}
