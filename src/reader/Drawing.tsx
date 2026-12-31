import { Eraser, Highlighter, Trash2, Undo2 } from 'lucide-react';
import { getStroke } from 'perfect-freehand';
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Button } from '../ui/Button.tsx';
import css from './Drawing.module.css';
import { DrawingContext, useDrawing, type DrawingState, type Point, type Stroke, type Tool } from './useDrawing.ts';

const INKS = [
  { name: 'Red', value: '#e4452c' },
  { name: 'Blue', value: '#2f55d4' },
  { name: 'Green', value: '#1f7a4a' },
  { name: 'White', value: '#ffffff' },
] as const;

/** Marks belong to their slide and last until the page is reloaded. */
export function DrawingProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [tool, setTool] = useState<Tool>({ kind: 'pen', color: INKS[0].value });
  const [strokes, setStrokes] = useState<Record<string, Stroke[]>>({});
  const edit = useCallback<DrawingState['edit']>(
    (slide, change) => setStrokes((all) => ({ ...all, [slide]: change(all[slide] ?? []) })),
    [],
  );
  const value = useMemo(() => ({ active, setActive, tool, setTool, strokes, edit }), [active, tool, strokes, edit]);
  return <DrawingContext value={value}>{children}</DrawingContext>;
}

function outline({ points, marker }: Pick<Stroke, 'points' | 'marker'>): string {
  const shape = getStroke(
    points,
    marker ? { size: 26, thinning: 0, smoothing: 0.7 } : { size: 7, thinning: 0.45, smoothing: 0.6 },
  );
  if (shape.length === 0) return '';
  return `M${shape.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

/** One line. Lines that are finished are not worked out again while the next one is drawn. */
const Mark = memo(function Mark({ stroke }: { stroke: Stroke }) {
  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${stroke.width} ${stroke.height}`} preserveAspectRatio="none">
      <path data-stroke={stroke.id} d={outline(stroke)} fill={stroke.color} opacity={stroke.marker ? 0.42 : 1} />
    </svg>
  );
});

/** The sheet of glass over one slide. It scrolls with the slide, so marks stay where they were made. */
export function DrawingSheet({ slide }: { slide: string }) {
  const { active, tool, strokes, edit } = useDrawing();
  const [current, setCurrent] = useState<Stroke | null>(null);
  /** The same line for the handlers: pointers can move more often than React draws. */
  const line = useRef<Stroke | null>(null);
  /** The finger or pen that is drawing. A second finger, or a palm on the screen, does not disturb it. */
  const hand = useRef<number | null>(null);

  useEffect(() => {
    // The sheet may go away before an eraser is lifted. A line in progress still finishes.
    if (!active && !line.current) hand.current = null;
  }, [active]);

  const draw = (stroke: Stroke | null) => {
    line.current = stroke;
    setCurrent(stroke);
  };

  const at = (event: PointerEvent<SVGSVGElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top, event.pressure || 0.5];
  };

  const erase = (event: PointerEvent<SVGSVGElement>) => {
    const hit = document.elementFromPoint(event.clientX, event.clientY)?.getAttribute('data-stroke');
    if (hit) edit(slide, (all) => all.filter((stroke) => stroke.id !== hit));
  };

  const start = (event: PointerEvent<SVGSVGElement>) => {
    // A pen may take over, because the palm often comes first.
    if (hand.current !== null && event.pointerType !== 'pen') return;
    hand.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (tool.kind === 'eraser') {
      erase(event);
      return;
    }
    const { width, height } = event.currentTarget.getBoundingClientRect();
    draw({
      id: String(event.timeStamp),
      width,
      height,
      color: tool.color,
      marker: tool.kind === 'marker',
      points: [at(event)],
    });
  };

  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerId !== hand.current) return;
    if (tool.kind === 'eraser') erase(event);
    else if (line.current) draw({ ...line.current, points: [...line.current.points, at(event)] });
  };

  const end = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerId !== hand.current) return;
    hand.current = null;
    const finished = line.current;
    if (finished) edit(slide, (all) => [...all, finished]);
    draw(null);
  };

  const all = [...(strokes[slide] ?? []), ...(current ? [current] : [])];
  if (!active && all.length === 0) return null;

  return (
    <svg
      className={css.sheet}
      data-active={active || undefined}
      data-tool={tool.kind}
      aria-label="Drawing on this slide"
      role="img"
      onPointerDown={active ? start : undefined}
      // Not tied to `active`: a line in progress may still finish after Escape.
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
    >
      {all.map((stroke) => (
        <Mark key={stroke.id} stroke={stroke} />
      ))}
    </svg>
  );
}

export function DrawingTools({ slide }: { slide: string }) {
  const { active, setActive, tool, setTool, strokes, edit } = useDrawing();
  const bar = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    if (bar.current?.contains(document.activeElement)) {
      // Back to the button that started it: the pencil, or the menu where the pencil has no room. A hidden one refuses.
      const openers = document.querySelectorAll<HTMLElement>('[data-opens-drawing]');
      for (const opener of openers) {
        opener.focus();
        if (document.activeElement === opener) break;
      }
    }
    setActive(false);
  }, [setActive]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      // An open menu, teacher cue or dialog takes Escape for itself.
      if (event.key === 'Escape' && !document.querySelector(':popover-open, dialog[open]')) close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, close]);

  if (!active) return null;
  const empty = !strokes[slide]?.length;
  const color = tool.kind === 'eraser' ? INKS[0].value : tool.color;

  return (
    <div ref={bar} role="toolbar" aria-label="Drawing tools" className={css.tools}>
      {INKS.map((ink) => (
        <button
          key={ink.value}
          type="button"
          className={css.ink}
          style={{ '--ink-color': ink.value } as CSSProperties}
          aria-label={`${ink.name} pen`}
          aria-pressed={tool.kind !== 'eraser' && tool.color === ink.value}
          onClick={() => setTool({ kind: tool.kind === 'marker' ? 'marker' : 'pen', color: ink.value })}
        />
      ))}
      <span className={css.rule} />
      <button
        type="button"
        className={css.tool}
        aria-label="Highlighter"
        aria-pressed={tool.kind === 'marker'}
        onClick={() => setTool({ kind: tool.kind === 'marker' ? 'pen' : 'marker', color })}
      >
        <Highlighter aria-hidden="true" />
      </button>
      <button
        type="button"
        className={css.tool}
        aria-label="Eraser"
        aria-pressed={tool.kind === 'eraser'}
        onClick={() => setTool({ kind: 'eraser' })}
      >
        <Eraser aria-hidden="true" />
      </button>
      <button
        type="button"
        className={css.tool}
        aria-label="Undo"
        disabled={empty}
        onClick={() => edit(slide, (all) => all.slice(0, -1))}
      >
        <Undo2 aria-hidden="true" />
      </button>
      <button
        type="button"
        className={css.tool}
        aria-label="Clear this slide"
        disabled={empty}
        onClick={() => edit(slide, () => [])}
      >
        <Trash2 aria-hidden="true" />
      </button>
      <Button look="primary" className={css.finish} onClick={close}>
        Done
      </Button>
    </div>
  );
}
