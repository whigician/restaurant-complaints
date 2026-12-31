import { Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import { Cross, Tick } from './Marks.tsx';
import css from './Notice.module.css';

export type NoticeKind = 'good' | 'bad' | 'hint';

const ICONS = { good: Tick, bad: Cross, hint: Lightbulb };

/** Feedback in words, never in color alone. Screen readers hear it as it appears. */
export function Notice({ kind, children }: { kind: NoticeKind | null; children?: ReactNode }) {
  const Icon = kind && ICONS[kind];
  return (
    <div role="status" className={css.slot}>
      {Icon && (
        <p className={`${css.notice} ${css[kind]}`}>
          <span className={css.icon} aria-hidden="true">
            <Icon />
          </span>
          <span>{children}</span>
        </p>
      )}
    </div>
  );
}
