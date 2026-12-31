import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Layers,
  Lightbulb,
  List,
  Maximize,
  Minimize,
  Moon,
  Pencil,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import type { Lesson, SlideMeta } from '../content/types.ts';
import { Roll } from '../ui/Roll.tsx';
import css from './TopBar.module.css';

interface ReaderSettings {
  drawing: boolean;
  onDrawing: () => void;
  dark: boolean;
  onDark: (event: MouseEvent<HTMLElement>) => void;
  muted: boolean;
  onMuted: () => void;
  fullscreen: { active: boolean; toggle: () => void; supported: boolean };
}

interface Paging {
  index: number;
  count: number;
  onPrevious: () => void;
  onNext: () => void;
}

/** Previous, where you are, Next. In the bar on wide screens, in the thumb's reach on phones. */
export function Pager({ index, count, onPrevious, onNext }: Paging) {
  const last = index === count - 1;
  return (
    <nav className={css.pager} aria-label="Slides">
      <button type="button" className={css.previous} disabled={index === 0} onClick={onPrevious}>
        <ChevronLeft aria-hidden="true" />
        <span>Previous</span>
      </button>
      <p className={css.count} aria-live="polite">
        <span className="visually-hidden">Slide </span>
        <b>
          <Roll>{index + 1}</Roll>
        </b>{' '}
        of {count}
      </p>
      <button type="button" className={css.next} onClick={onNext}>
        <span>{last ? 'Finish' : 'Next slide'}</span>
        <ChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}

function toolList(settings: ReaderSettings) {
  const { drawing, onDrawing, dark, onDark, muted, onMuted, fullscreen } = settings;
  return [
    {
      id: 'draw',
      label: drawing ? 'Stop drawing' : 'Draw on the slide',
      icon: <Pencil />,
      on: drawing,
      action: onDrawing,
    },
    { id: 'theme', label: dark ? 'Light mode' : 'Dark mode', icon: dark ? <Sun /> : <Moon />, action: onDark },
    {
      id: 'sound',
      label: muted ? 'Turn sound effects on' : 'Turn sound effects off',
      icon: muted ? <VolumeX /> : <Volume2 />,
      action: onMuted,
    },
    ...(fullscreen.supported
      ? [
          {
            id: 'fullscreen',
            label: fullscreen.active ? 'Leave full screen' : 'Full screen',
            icon: fullscreen.active ? <Minimize /> : <Maximize />,
            action: fullscreen.toggle,
          },
        ]
      : []),
  ] as { id: string; label: string; icon: ReactNode; on?: boolean; action: (event: MouseEvent<HTMLElement>) => void }[];
}

interface TopBarProps {
  lesson: Lesson;
  slide: SlideMeta;
  settings: ReaderSettings;
  paging: Paging;
  onSlides: () => void;
}

export function TopBar({ lesson, slide, settings, paging, onSlides }: TopBarProps) {
  const tools = toolList(settings);
  return (
    <header className={css.bar}>
      <div className={css.brand}>
        <span className={css.mark} aria-hidden="true">
          <Layers />
        </span>
        <div>
          <p className={css.name}>{lesson.course}</p>
          <p className={css.unit}>{lesson.unit}</p>
        </div>
      </div>

      <div className={css.middle}>
        <Pager {...paging} />
      </div>

      <div className={css.tools}>
        <div className={css.wide}>
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={css.icon}
              data-tool={tool.id}
              data-opens-drawing={tool.id === 'draw' || undefined}
              aria-label={tool.label}
              title={tool.label}
              aria-pressed={tool.on}
              onClick={tool.action}
            >
              {/* A new icon turns into place. */}
              <span key={tool.label}>{tool.icon}</span>
            </button>
          ))}
        </div>
        <button type="button" className={css.cue} popoverTarget="teacher-cue">
          <Lightbulb aria-hidden="true" />
          <span>Teacher cue</span>
        </button>
        <button
          type="button"
          className={`${css.icon} ${css.more}`}
          aria-label="Reader tools"
          data-opens-drawing
          popoverTarget="reader-tools"
        >
          <Ellipsis />
        </button>
        <button type="button" className={`${css.icon} ${css.slides}`} aria-label="Slides" onClick={onSlides}>
          <List />
        </button>
      </div>

      <div id="reader-tools" popover="auto" className={css.menu}>
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            popoverTarget="reader-tools"
            popoverTargetAction="hide"
            onClick={tool.action}
          >
            {tool.icon}
            {tool.label}
          </button>
        ))}
        {/* Opened from script: as a nested popover it would leave this menu open behind it. */}
        <button
          type="button"
          popoverTarget="reader-tools"
          popoverTargetAction="hide"
          onClick={() => document.getElementById('teacher-cue')?.showPopover()}
        >
          <Lightbulb />
          Teacher cue
        </button>
      </div>

      <TeacherCue slide={slide} />
    </header>
  );
}

function TeacherCue({ slide }: { slide: SlideMeta }) {
  return (
    <section id="teacher-cue" popover="auto" className={css.card} aria-labelledby="teacher-cue-title">
      <button
        type="button"
        className={css.close}
        popoverTarget="teacher-cue"
        popoverTargetAction="hide"
        aria-label="Close teacher cue"
      >
        <X aria-hidden="true" />
      </button>
      <h2 id="teacher-cue-title">Teaching “{slide.title}”</h2>
      <p>{slide.cue.aim}</p>
      <ol>
        {slide.cue.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
  );
}
