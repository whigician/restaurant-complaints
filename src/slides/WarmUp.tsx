import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type CSSProperties } from 'react';
import { Matching } from '../activities/matching/Matching.tsx';
import { Building } from '../art/neighbors/Building.tsx';
import { TwoFlats } from '../art/neighbors/TwoFlats.tsx';
import { BUILDING_SPOTS, type Trouble } from '../art/neighbors/spots.ts';
import { lesson } from '../content/lesson.ts';
import { useProgress } from '../lib/Progress.tsx';
import { useSpeech } from '../lib/Speech.tsx';
import { useEntrance } from '../motion/Entrance.tsx';
import type { SlideProps } from '../reader/types.ts';
import { Button } from '../ui/Button.tsx';
import { Tabs } from '../ui/Tabs.tsx';
import { Title } from '../ui/Title.tsx';
import css from './WarmUp.module.css';

const [complaints, talk] = lesson.matchSets as [(typeof lesson.matchSets)[0], (typeof lesson.matchSets)[0]];

const SPOT_NAMES: Record<Trouble, string> = {
  music: 'Loud music',
  dog: 'Barking dog',
  smell: 'Bad smell',
  laundry: 'Washing machine',
  garage: 'Car in front of the garage',
};

export default function WarmUp({ onNext }: SlideProps) {
  const { attempts } = useProgress();
  const { speaking, voice } = useSpeech();
  const at = useEntrance(0.07, 0.2);
  /** Goes up with every wrong answer. The neighbors do not get quieter by themselves. */
  const [fuss, setFuss] = useState(0);
  const solved = (id: string) => attempts[`match-${id}`]?.solved ?? [];
  const firstOpen = (set: typeof complaints) =>
    (set.pairs.find((pair) => !solved(set.id).includes(pair.id)) ?? set.pairs.at(-1)!).id;

  const [part, setPart] = useState(() =>
    solved(complaints.id).length === complaints.pairs.length ? talk.id : complaints.id,
  );
  const [current, setCurrent] = useState(() => ({
    [complaints.id]: firstOpen(complaints),
    [talk.id]: firstOpen(talk),
  }));

  const set = part === talk.id ? talk : complaints;
  const pick = (id: string) => setCurrent((all) => ({ ...all, [set.id]: id }));
  const calm = new Set(solved(complaints.id));
  const active = current[set.id]!;

  // On small screens the picture is a camera that moves from window to window: where it looks, and how much must fit in.
  const spot = BUILDING_SPOTS[active as Trouble];
  const view =
    set === complaints
      ? { x: spot.x + spot.w / 2, y: spot.y + spot.h / 2 + 2, wide: spot.w + 48, tall: Math.min(spot.h + 48, 188) }
      : { x: 245, y: 482, wide: 410, tall: 244 };
  const camera = {
    '--cx': view.x,
    // Never below the street, where the drawing ends.
    '--cy': Math.min(view.y, 640 - view.tall / 2),
    '--wide': view.wide,
    '--tall': view.tall,
  } as CSSProperties;

  return (
    <div className={css.warmUp}>
      <div className={css.heading}>
        <Title>Match the complaints with the responses</Title>
        <Tabs
          label="Exercise"
          value={part}
          onChange={setPart}
          options={[complaints, talk].map((item) => ({
            value: item.id,
            label: item.tab,
            detail: `${solved(item.id).length}/${item.pairs.length}`,
          }))}
        />
      </div>

      <div className={css.picture}>
        <div className={css.building} style={camera}>
          {/*
            One house goes down into the street, the next one comes up. On small screens the camera
            moves along the wall from one to the other. --away: 1 is out of sight, 0 is in its place.
          */}
          <AnimatePresence mode="wait">
            <motion.div
              key={set.id}
              className={css.house}
              style={{ '--side': set === complaints ? -1 : 1 } as CSSProperties}
              initial={{ '--away': 1 }}
              animate={{ '--away': 0 }}
              exit={{ '--away': 1, transition: { duration: 0.32, ease: [0.5, 0, 0.9, 0.6] } }}
              transition={{ type: 'spring', stiffness: 120, damping: 14, delay: at(0) }}
            >
              {set === complaints ? (
                <>
                  <Building solved={calm} active={calm.has(active) ? undefined : active} fuss={fuss} />
                  {Object.entries(BUILDING_SPOTS).map(([id, box]) => (
                    <button
                      key={id}
                      type="button"
                      className={css.spot}
                      aria-label={`${SPOT_NAMES[id as Trouble]}${calm.has(id) ? ', solved' : ''}`}
                      aria-pressed={active === id}
                      style={{
                        left: `${(box.x / 490) * 100}%`,
                        top: `${(box.y / 640) * 100}%`,
                        width: `${(box.w / 490) * 100}%`,
                        height: `${(box.h / 640) * 100}%`,
                      }}
                      onClick={() => pick(id)}
                    />
                  ))}
                </>
              ) : (
                <TwoFlats
                  calm={solved(talk.id).length === talk.pairs.length}
                  part={active}
                  answered={solved(talk.id).includes(active)}
                  fuss={fuss}
                  speaking={speaking?.startsWith('noise-') ? (speaking.endsWith('prompt') ? 'prompt' : 'reply') : null}
                  voice={voice}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className={css.work}>
        <Matching
          key={set.id}
          set={set}
          offer={set === talk ? 3 : undefined}
          current={active}
          onCurrent={pick}
          onWrong={() => setFuss((count) => count + 1)}
          finished={
            set === complaints ? (
              <Button
                data-focus
                look="primary"
                size="l"
                iconAfter={<ArrowRight aria-hidden="true" />}
                onClick={() => setPart(talk.id)}
              >
                Go on to “{talk.tab}”
              </Button>
            ) : (
              <Button data-focus look="primary" size="l" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
                Watch the video
              </Button>
            )
          }
        />
      </div>
    </div>
  );
}
