import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { WordOrder } from '../activities/word-order/WordOrder.tsx';
import { lesson } from '../content/lesson.ts';
import { useProgress } from '../lib/Progress.tsx';
import type { SlideProps } from '../reader/types.ts';
import { Button } from '../ui/Button.tsx';
import { Tabs } from '../ui/Tabs.tsx';

const sets = lesson.orderSets;

export default function Practice({ onNext }: SlideProps) {
  const { attempts } = useProgress();
  const count = (id: string) => attempts[`order-${id}`]?.solved.length ?? 0;
  const [current, setCurrent] = useState(
    () => (sets.find((set) => count(set.id) < set.sentences.length) ?? sets[0]!).id,
  );
  const set = sets.find((item) => item.id === current)!;
  const next = sets[sets.indexOf(set) + 1];

  return (
    <WordOrder
      key={set.id}
      set={set}
      tabs={
        <Tabs
          label="Exercise"
          value={current}
          onChange={setCurrent}
          options={sets.map((item) => ({ value: item.id, label: item.tab }))}
        />
      }
      finished={
        next ? (
          <Button
            data-focus
            look="primary"
            iconAfter={<ArrowRight aria-hidden="true" />}
            onClick={() => setCurrent(next.id)}
          >
            Go on to “{next.tab}”
          </Button>
        ) : (
          <Button data-focus look="primary" iconAfter={<ArrowRight aria-hidden="true" />} onClick={onNext}>
            Finish the lesson
          </Button>
        )
      }
    />
  );
}
