import { PanelRightClose, PanelRightOpen, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, type ComponentType } from 'react';
import type { SlideId, SlideMeta } from '../content/types.ts';
import { snap } from '../motion/springs.ts';
import { Tick } from '../ui/Marks.tsx';
import { Roll } from '../ui/Roll.tsx';
import css from './SlideRail.module.css';

interface SlideState {
  solved: number;
  total: number;
  done: boolean;
}

interface RailProps {
  /** The small picture of a slide. */
  Thumb: ComponentType<{ id: SlideId }>;
  slides: readonly SlideMeta[];
  states: readonly SlideState[];
  index: number;
  onPick: (index: number) => void;
}

function SlideList({ Thumb, slides, states, index, onPick }: RailProps) {
  const current = useRef<HTMLButtonElement>(null);
  const pill = useId();
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which is not a clean-up function.
    void current.current?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  return (
    <ol className={css.list}>
      {slides.map((slide, position) => {
        const state = states[position]!;
        const begun = state.solved > 0 && !state.done;
        return (
          <li key={slide.id}>
            <button
              ref={position === index ? current : undefined}
              type="button"
              className={css.item}
              aria-current={position === index ? 'page' : undefined}
              onClick={() => onPick(position)}
            >
              {position === index && (
                <motion.i layoutId={pill} className={css.pill} style={{ borderRadius: 20 }} transition={snap} />
              )}
              <span className={css.thumb} data-tone={slide.tone}>
                <Thumb id={slide.id} />
                {state.done && (
                  <span className={css.done}>
                    <Tick />
                  </span>
                )}
              </span>
              <span className={css.words}>
                <span className={css.title}>
                  <span className={css.number}>{position + 1}</span>
                  <span>{slide.title}</span>
                </span>
                <span className={css.note}>
                  {state.done ? 'Finished' : begun ? `${state.solved} of ${state.total} done` : slide.note}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Seven segments from cold to hot. Finished slides fill in. */
function Meter({ slides, states }: Pick<RailProps, 'slides' | 'states'>) {
  const withWork = states.filter((state) => state.total > 0);
  const finished = withWork.filter((state) => state.done).length;
  return (
    <div className={css.meter}>
      <p>
        <b>
          <Roll>{finished}</Roll>
        </b>{' '}
        of <b>{withWork.length}</b> activities finished
      </p>
      <div aria-hidden="true">
        {slides.map((slide, position) => (
          <i
            key={slide.id}
            data-tone={slide.tone}
            data-done={states[position]!.done || (position === 0 && finished > 0) || undefined}
          />
        ))}
      </div>
    </div>
  );
}

function TrialLink() {
  return (
    <a className={css.trial} href="https://bostonenglishcenter.com/bookTrial" target="_blank" rel="noreferrer">
      Book a free trial class
    </a>
  );
}

/** Beside the slide on wide screens. Narrow it to thumbnails when the slide needs the room. */
export function SlideRail({
  narrow,
  onNarrow,
  ...rail
}: RailProps & { narrow: boolean; onNarrow: (narrow: boolean) => void }) {
  return (
    <aside className={css.rail} data-narrow={narrow || undefined} aria-label="Slide navigation">
      <div className={css.head}>
        <h2>Slides</h2>
        <button
          type="button"
          className={css.toggle}
          aria-expanded={!narrow}
          aria-label={narrow ? 'Show slide names' : 'Hide slide names'}
          onClick={() => onNarrow(!narrow)}
        >
          {narrow ? <PanelRightOpen aria-hidden="true" /> : <PanelRightClose aria-hidden="true" />}
        </button>
      </div>
      <Meter {...rail} />
      <SlideList {...rail} />
      <TrialLink />
    </aside>
  );
}

/** The same list in a drawer, for tablets and phones. */
export function SlideDrawer({ open, onClose, onPick, ...rail }: RailProps & { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    // A press on the backdrop lands on the dialog element itself. Escape works without help.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className={css.drawer}
      aria-label="Slide navigation"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className={css.sheet}>
        <div className={css.head}>
          <h2>Slides</h2>
          <button type="button" className={css.toggle} aria-label="Close slides" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <Meter {...rail} />
        {open && (
          <SlideList
            {...rail}
            onPick={(position) => {
              onPick(position);
              onClose();
            }}
          />
        )}
        <TrialLink />
      </div>
    </dialog>
  );
}
