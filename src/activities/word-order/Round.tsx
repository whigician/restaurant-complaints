import { closestCenter, DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { motion, useIsPresent } from 'motion/react';
import { useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import type { Line } from '../../content/types.ts';
import { useSpeech } from '../../lib/Speech.tsx';
import { Pass, Served } from './Pass.tsx';
import { useReadAloud } from './useReadAloud.ts';
import { useWordOrder, type WordOrderEvents } from './useWordOrder.ts';
import css from './WordOrder.module.css';
import { HeldTicket, WordTicket } from './WordTicket.tsx';

interface RoundProps extends WordOrderEvents {
  ref?: Ref<HTMLDivElement>;
  sentence: Line;
  solved: boolean;
  /** Under the finished sentence: where to go from here. */
  after: ReactNode;
}

/** One sentence: its words on the rail, and below them the bell or the finished sentence. */
export function Round({ ref, sentence, solved, after, ...events }: RoundProps) {
  const rail = useRef<HTMLUListElement>(null);
  const { words, order, checked, notice, said, picked, rings, move, press, step, letGo, check, hint, show } =
    useWordOrder(sentence, solved, rail, events);
  const [held, setHeld] = useState<number | null>(null);
  const present = useIsPresent();
  const { speaking, voice } = useSpeech();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  // When the sentence is read out, every word hops on its ticket.
  useReadAloud(rail, order, speaking === sentence.id ? voice : null);

  // Enough width for the whole sentence, so the words stay on one line wherever the screen allows it.
  const units = words.reduce((sum, word) => sum + word.length * 0.58 + 1.75, 0);

  return (
    <div ref={ref} className={css.round} inert={!present}>
      <div
        className={css.inner}
        role="group"
        aria-label="Words to put in order"
        data-focus={solved ? undefined : true}
        tabIndex={-1}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => {
            setHeld(Number(active.id));
            letGo();
          }}
          // Words differ in width and may wrap, so the row really reorders while a ticket is held over it.
          onDragOver={({ active, over }) =>
            over && move(order.indexOf(Number(active.id)), order.indexOf(Number(over.id)))
          }
          onDragEnd={() => setHeld(null)}
          onDragCancel={() => setHeld(null)}
        >
          <SortableContext items={order.map(String)} strategy={() => null} disabled={solved}>
            <ul
              ref={rail}
              className={css.rail}
              style={{ '--units': units } as CSSProperties}
              data-solved={solved || undefined}
              data-own-arrows
            >
              {order.map((index, place) => (
                <WordTicket
                  key={index}
                  id={String(index)}
                  word={words[index]!}
                  place={place}
                  total={order.length}
                  state={checked ? (checked[place] ? 'right' : 'wrong') : undefined}
                  fixed={solved}
                  picked={picked === index}
                  rings={rings}
                  onPress={() => press(place)}
                  onStep={(by) => step(place, by)}
                />
              ))}
            </ul>
          </SortableContext>
          <DragOverlay dropAnimation={{ duration: 340, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' }}>
            {held !== null && <HeldTicket word={words[held]!} units={units} />}
          </DragOverlay>
        </DndContext>
        <p className="visually-hidden" aria-live="polite">
          {said}
        </p>

        <motion.div className={css.pass} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
          {solved ? (
            <Served sentence={sentence} voice={voice} fresh={rings > 0}>
              {after}
            </Served>
          ) : (
            <Pass notice={notice} rings={rings} onCheck={check} onHint={hint} onShow={show} />
          )}
        </motion.div>
      </div>
    </div>
  );
}
