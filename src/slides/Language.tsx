import { ArrowRight, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { C } from '../art/palette.ts';
import { TableTalk, type SceneState } from '../art/Restaurant.tsx';
import { lesson } from '../content/lesson.ts';
import type { Line, Mood, PhraseGroup } from '../content/types.ts';
import { useActivity } from '../lib/Progress.tsx';
import { useSpeech } from '../lib/Speech.tsx';
import type { Voice } from '../lib/voice.ts';
import { useEntrance } from '../motion/Entrance.tsx';
import { paper, settle, travel } from '../motion/springs.ts';
import { useArrival } from '../motion/useArrival.ts';
import type { SlideProps } from '../reader/Reader.tsx';
import { Button } from '../ui/Button.tsx';
import { Tick } from '../ui/Marks.tsx';
import { Bars } from '../ui/SpeakButton.tsx';
import { Tabs } from '../ui/Tabs.tsx';
import { Title } from '../ui/Title.tsx';
import { Words } from '../ui/Words.tsx';
import css from './Language.module.css';

const groups = lesson.phraseGroups;
const LINE_IDS = groups.flatMap((group) => [group.lead.id, ...group.phrases.map((phrase) => phrase.id)]);

/** How the scene looks in each mood: cool while apologizing, warm when accepted, heated when refused. */
const SCENES: Record<Mood, SceneState & { wall: string }> = {
  sorry: { wall: C.ice, waiter: 'sorry', customer: 'worried', plate: 'table' },
  happy: { wall: C.butter, waiter: 'happy', customer: 'happy', plate: 'table', hot: true },
  upset: { wall: C.coral, waiter: 'worried', customer: 'upset', plate: 'table' },
};

/** What the two people do on a line, where it is more than the mood of the panel. */
const GESTURES: Record<string, Partial<SceneState>> = {
  'say-sorry-1': { waiter: 'bowing' },
  'say-sorry-3': { waiter: 'worried' },
  'say-sorry-4': { waiter: 'worried' },
  'say-sorry-5': { waiter: 'bowing' },
  'say-accept-1': { customer: 'easy' },
  'say-accept-2': { customer: 'grateful', waiter: 'bowing' },
  'say-accept-3': { customer: 'grateful' },
  'say-accept-4': { customer: 'easy' },
  'say-accept-5': { customer: 'easy' },
  'say-refuse-2': { customer: 'stopping', waiter: 'sorry' },
  'say-refuse-3': { customer: 'stopping' },
  'say-refuse-4': { customer: 'asking' },
  'say-refuse-5': { customer: 'disappointed', waiter: 'sorry' },
};

export default function Language({ onNext }: SlideProps) {
  const heard = useActivity('language', LINE_IDS, false);
  const { speaking } = useSpeech();
  const [active, setActive] = useState(groups[0]!.id);

  const { solve } = heard;
  useEffect(() => {
    if (speaking && LINE_IDS.includes(speaking)) solve(speaking);
  }, [speaking, solve]);

  return (
    <div className={css.language}>
      <div className={css.heading}>
        <div>
          <Title>Apologies in a restaurant</Title>
          <p>
            Press an expression and watch who says it.{' '}
            <span>
              <b>{heard.solved.size}</b> of <b>{heard.total}</b> heard
            </span>
          </p>
        </div>
        <div className={css.tabs}>
          <Tabs
            label="Expressions"
            value={active}
            onChange={setActive}
            options={groups.map((group) => ({ value: group.id, label: group.title.split(' ')[0]! }))}
          />
        </div>
        {heard.done && (
          <Button look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
            Go to practice
          </Button>
        )}
      </div>

      <div className={css.panels}>
        {groups.map((group, index) => (
          <Panel key={group.id} group={group} order={index} heard={heard.solved} active={group.id === active} />
        ))}
      </div>
    </div>
  );
}

interface PanelProps {
  group: PhraseGroup;
  order: number;
  heard: ReadonlySet<string>;
  active: boolean;
}

function Panel({ group, order, heard, active }: PanelProps) {
  const at = useEntrance(0.07, (order + 0.5) / 3);
  const { speaking, voice, speak, stop } = useSpeech();
  const lines = [group.lead, ...group.phrases];
  const [said, setSaid] = useState<{ line: Line; from?: DOMRect }>({ line: group.lead });
  const now = lines.find((line) => line.id === speaking);
  const { wall, ...scene } = SCENES[group.mood];

  const say = (line: Line, from?: DOMRect) => {
    setSaid({ line, from });
    speak(line);
  };

  return (
    <motion.section
      className={css.panel}
      initial={{ y: '85%', rotate: [-5, 3, 6][order] }}
      animate={{ y: 0, rotate: 0 }}
      transition={{ ...travel, delay: at(0), rotate: { ...paper, delay: at(0) } }}
      data-active={active || undefined}
      data-speaker={group.speaker}
      aria-labelledby={group.id}
      style={{ '--wall': wall } as CSSProperties}
    >
      <header>
        <h3 id={group.id}>{group.title}</h3>
        <p>{group.note}</p>
      </header>

      <div className={css.scene}>
        <motion.button
          type="button"
          layout="size"
          className={css.bubble}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...settle, delay: at(6), layout: settle }}
          data-speaking={now ? true : undefined}
          aria-label={`${group.speaker === 'waiter' ? 'Waiter' : 'Customer'}: ${said.line.text} Listen`}
          onClick={() => (now ? stop() : say(said.line))}
        >
          <Said key={said.line.id} line={said.line} from={said.from} voice={voice} />
          {now ? <Bars /> : <Volume2 aria-hidden="true" />}
        </motion.button>
        <div className={css.picture}>
          <TableTalk
            {...scene}
            order={order}
            {...GESTURES[said.line.id]}
            speaker={now ? group.speaker : null}
            voice={now ? voice : null}
            title={`${group.title}: ${group.note}`}
          />
        </div>
      </div>

      <ul>
        {group.phrases.map((phrase) => (
          <li key={phrase.id}>
            <button
              type="button"
              className={css.phrase}
              data-speaking={speaking === phrase.id || undefined}
              onClick={({ currentTarget }) =>
                speaking === phrase.id ? stop() : say(phrase, currentTarget.lastElementChild?.getBoundingClientRect())
              }
            >
              <span className={css.icon} data-heard={heard.has(phrase.id) || undefined}>
                {speaking === phrase.id ? <Bars /> : heard.has(phrase.id) ? <Tick /> : <Volume2 aria-hidden="true" />}
              </span>
              <span>{phrase.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </motion.section>
  );
}

/** The words in the bubble. They fly up from the list to the person who says them. */
function Said({ line, from, voice }: { line: Line; from?: DOMRect; voice: Voice | null }) {
  const arriving = useArrival<HTMLSpanElement>(from);
  return (
    <span ref={arriving} className={css.said}>
      <Words line={line} voice={voice} />
    </span>
  );
}
