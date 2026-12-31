import { motion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { useEntrance } from '../motion/Entrance.tsx';
import { settle, snap } from '../motion/springs.ts';
import css from './Tabs.module.css';

interface TabsProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string; detail?: ReactNode; icon?: ReactNode }[];
}

/** A small either/or switch: two exercises, two modes, two versions. */
export function Tabs<T extends string>({ label, value, onChange, options }: TabsProps<T>) {
  const pill = useId();
  const at = useEntrance(0.07, 0.35);
  return (
    <motion.div
      role="group"
      aria-label={label}
      className={css.tabs}
      initial={{ scaleX: 0.5, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{ ...settle, delay: at(2), opacity: { duration: 0.12, delay: at(2) } }}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {/* One pill for the whole switch: it slides to the choice. */}
          {option.value === value && (
            <motion.i layoutId={pill} className={css.pill} style={{ borderRadius: 999 }} transition={snap} />
          )}
          {option.icon}
          <span>{option.label}</span>
          {option.detail !== undefined && <span className={css.detail}>{option.detail}</span>}
        </button>
      ))}
    </motion.div>
  );
}
