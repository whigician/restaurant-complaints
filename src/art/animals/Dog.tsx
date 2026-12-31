import { useRef } from 'react';
import { Spring } from '../../motion/spring.ts';
import { useFrames } from '../../motion/useFrames.ts';
import { useParts } from '../../motion/useParts.ts';
import { C } from '../palette.ts';

const fur = '#CF8145';
const furLight = '#EDA868';
const furMid = '#B56E38';
const furDeep = '#8C4A26';
const cream = '#FFE9CC';
const creamDeep = '#E9C396';

/** Two barks, a third for good measure, and a moment to listen whether anybody answers. */
const BARKS = [0, 0.34, 0.95] as const;
const ROUND = 2.1;

interface DogProps {
  /** Goes up with every wrong answer. He takes it personally. */
  fuss?: number;
}

/** A small terrier with a loud opinion, front paws on the windowsill. Looks to the right; y = 0 is the sill. */
export function BarkingDog({ fuss = 0 }: DogProps) {
  const root = useRef<SVGGElement>(null);
  const parts = useParts(root);
  const rig = useRef({
    head: new Spring(0, 210, 13),
    jaw: new Spring(3, 900, 40),
    ear: new Spring(0, 130, 7),
    hop: new Spring(0, 260, 15),
    bark: -1,
    round: -1,
  });

  useFrames(root, (now, seconds) => {
    const { head, jaw, ear, hop } = rig.current;
    const pace = 1 + Math.min(fuss, 4) * 0.16;
    const time = now * pace;
    const round = Math.floor(time / ROUND);
    const since = time - round * ROUND;
    const bark = BARKS.findLastIndex((start) => since >= start && since < start + 0.17);
    if (bark >= 0 && (bark !== rig.current.bark || round !== rig.current.round)) {
      head.speed -= 330;
      ear.speed += 720;
      hop.speed -= 150;
    }
    Object.assign(rig.current, { bark, round });

    // Between two rounds he tilts his head and listens.
    const listening = since > 1.45;
    const angle = head.step(listening ? 9 : -5, seconds);
    const open = jaw.step(bark >= 0 ? 34 : listening ? 4 : 9, seconds);
    const lift = hop.step(0, seconds);
    const set = (part: string, value: string) => parts.current[part]?.setAttribute('transform', value);
    set('dog', `translate(0 ${lift.toFixed(2)})`);
    set('head', `rotate(${angle.toFixed(2)})`);
    set('jaw', `rotate(${open.toFixed(2)} 24 -27)`);
    const flap = ear.step(-angle * 1.4 + (listening ? -14 : 0), seconds);
    set('ear', `rotate(${flap.toFixed(2)} -2 -76)`);
    set('farEar', `rotate(${(flap * 0.8).toFixed(2)} 16 -78)`);
    set('brow', `translate(0 ${listening ? -3 : bark >= 0 ? 2.5 : 0})`);
    set('tail', `rotate(${(Math.sin(now * 17) * 15).toFixed(2)} -44 60)`);
    parts.current['noise']?.setAttribute('opacity', bark >= 0 ? '1' : '0');
  });

  return (
    <g ref={root} transform="translate(0 -96)">
      <g data-part="tail">
        <path d="M-44 60C-70 48-78 26-72 4" fill="none" stroke={furDeep} strokeWidth="15" strokeLinecap="round" />
      </g>
      <g data-part="dog">
        <path d="M-10-48C-46-26-68 40-66 110H58C62 62 52 16 34-18z" fill={fur} />
        <path d="M-10-48C-46-26-68 40-66 110h26C-42 58-36 6-6-24z" fill={furDeep} opacity=".45" />
        <path d="M-44 92C-46 74-36 60-22 62-10 64-4 74-2 82 8 88 8 102 0 106H-34C-41 104-44 99-44 92z" fill={furMid} />
        <path d="M-20 94v11M-8 94v11" stroke={furDeep} strokeWidth="3" strokeLinecap="round" />
        <path d="M8 92C6 66 14 42 32 40 48 40 53 58 54 78 68 84 71 101 60 106H22C13 106 9 101 8 92z" fill={fur} />
        <path
          d="M40 42C49 48 53 60 54 78 68 84 71 101 60 106H50C60 101 58 88 46 83 44 70 44 55 40 42z"
          fill={furLight}
        />
        <path d="M34 95v10M46 95v10" stroke={furDeep} strokeWidth="3" strokeLinecap="round" />
        <path
          d="M37-10C44 4 49 22 50 44 46 42 43 38 40 34 40 46 37 56 32 64 29 57 26 50 23 45 21 55 17 63 11 69 7 60 5 52 4 44 0 48-5 51-10 52-4 34 6 16 16-2z"
          fill={cream}
        />
        <path d="M37-10C44 4 49 22 50 44 48 43 46 41 44 39 43 22 39 6 32-8z" fill={creamDeep} />
        <path d="M-33-14C-14 5 18 6 38-10" fill="none" stroke={C.tomato} strokeWidth="12" strokeLinecap="round" />
        <path
          d="M-33-14C-14 5 18 6 38-10"
          fill="none"
          stroke={C.coral}
          strokeWidth="3"
          strokeLinecap="round"
          transform="translate(1 -3)"
        />
        <circle cx="9" cy="13" r="9" fill={C.butter} />
        <circle cx="9" cy="13" r="3.4" fill={C.butterDeep} />

        <g data-part="head">
          <g data-part="farEar">
            <path d="M8-80C16-96 34-94 34-80 32-66 24-58 14-58z" fill={furDeep} />
          </g>
          <g data-part="noise" opacity="0" fill="none" stroke={C.tomato} strokeWidth="6" strokeLinecap="round">
            <path d="M102-58L116-68M106-38H124M100-18L113-8" />
          </g>
          {/* The inside of the mouth shows between the two jaws. */}
          <path d="M20-34L80-40 72-22 30-20z" fill="#5A1626" />
          <g data-part="jaw">
            <path
              d="M26-20C26-8 24 0 20 6 28 5 34 1 38-4 40 4 40 11 37 18 46 13 51 6 53-2 56 4 58 9 58 14 65 8 69 0 70-10L72-20z"
              fill={creamDeep}
            />
            <path d="M22-34C40-22 58-24 76-30 82-20 76-10 66-8 48-4 28-6 20-16z" fill={cream} />
            <path d="M34-24C46-32 62-34 72-29 66-21 46-17 34-24z" fill="#F0685A" />
          </g>
          <path
            d="M-24-30C-35-62-10-86 20-81 33-78 41-71 45-61L78-59C92-57 93-40 83-35L30-24C14-9-15-8-24-30z"
            fill={fur}
          />
          <path d="M-24-30C-32-54-20-74 0-80-14-62-16-38-6-15-15-17-21-22-24-30z" fill={furDeep} opacity=".45" />
          <path
            d="M-16-22C-20-14-26-8-34-6-28-2-20-1-12-4-14 2-18 6-22 10-10 10 0 6 8-2 14-8 20-16 24-24z"
            fill={fur}
          />
          <path
            d="M-2-78C-10-88-6-100 5-102 3-97 4-93 8-89 9-98 17-105 28-102 23-97 22-91 25-85 30-90 36-91 42-88 36-84 33-80 32-75z"
            fill={furLight}
          />
          <path d="M45-61L78-59C92-57 93-40 83-35L46-27 40-20 37-30 29-22 28-34C32-44 36-54 45-61z" fill={cream} />
          <path d="M63-36l2.6 7 4.4-8zM74-37l2.2 6 3.8-7z" fill={C.white} />
          <path d="M76-68C87-72 98-65 98-56 97-47 86-44 79-49 73-53 71-64 76-68z" fill={C.ink} />
          <path d="M82-64c4-1.6 8 0 9.6 3" fill="none" stroke={C.white} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="29" cy="-58" rx="8" ry="9" fill={C.white} />
          <circle cx="32" cy="-58" r="5.6" fill="#6B3B1E" />
          <circle cx="33" cy="-58" r="3.4" fill={C.ink} />
          <circle cx="34.5" cy="-60.5" r="1.8" fill={C.white} />
          <g data-part="brow">
            <path d="M12-70C20-86 42-86 50-70L42-73 43-64 35-71 31-63 26-71 19-65z" fill={cream} />
          </g>
          <g data-part="ear">
            <path d="M-14-78C-2-92 18-84 16-66 13-48 4-34-10-30-24-38-24-64-14-78z" fill={furDeep} />
            <path
              d="M-8-74C0-80 9-76 8-66 6-54 1-45-7-41"
              fill="none"
              stroke={fur}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        </g>
      </g>
    </g>
  );
}

/** The same dog, asleep on his cushion. y = 0 is the floor. */
export function SleepingDog() {
  const root = useRef<SVGGElement>(null);
  const parts = useParts(root);
  const ear = useRef(new Spring(0, 160, 8));

  useFrames(root, (now, seconds) => {
    const breath = Math.sin(now * 1.6);
    const set = (part: string, value: string) => parts.current[part]?.setAttribute('transform', value);
    set(
      'belly',
      `translate(0 -14) scale(${(1 + breath * 0.012).toFixed(4)} ${(1 + breath * 0.035).toFixed(4)}) translate(0 14)`,
    );
    set('head', `translate(0 ${(breath * -0.9).toFixed(2)})`);
    // Now and then something happens in his dream.
    if (Math.sin(now * 0.9) > 0.995) ear.current.speed += 60;
    set('ear', `rotate(${ear.current.step(0, seconds).toFixed(2)} 40 -52)`);
  });

  return (
    <g ref={root}>
      <path d="M-104 0C-112-26-96-34-78-34H78C98-34 110-24 104 0z" fill={C.tomatoDeep} />
      <path d="M-94-12C-98-30-84-40-66-40H66C86-40 98-30 94-12 60-2-60-2-94-12z" fill={C.coral} />
      <path d="M-66-22C-88-40-92-62-78-74" fill="none" stroke={furDeep} strokeWidth="13" strokeLinecap="round" />
      <g data-part="belly">
        <path d="M-78-14C-86-66-40-92 6-84 44-78 66-50 62-14z" fill={fur} />
        <path d="M-78-14C-84-52-62-78-32-84-54-64-58-36-46-14z" fill={furDeep} opacity=".45" />
        <path d="M-44-14C-52-44-28-60-6-50 10-42 12-26 6-14z" fill={furLight} opacity=".7" />
      </g>
      <path d="M20-14C22-26 40-30 58-28L96-26C104-24 104-14 96-13z" fill={cream} />
      <path d="M88-25v10M96-24v9" stroke={creamDeep} strokeWidth="3" strokeLinecap="round" />
      <g data-part="head">
        <path
          d="M22-40C18-64 38-78 60-72 72-69 78-62 82-54L104-50C116-47 116-32 106-28L46-22C32-22 24-28 22-40z"
          fill={fur}
        />
        <path d="M82-54L104-50C116-47 116-32 106-28L70-24 66-18 62-26 54-19 56-32C62-42 70-50 82-54z" fill={cream} />
        <path d="M100-57C110-60 119-54 118-46 116-39 107-37 101-41 96-45 95-54 100-57z" fill={C.ink} />
        <path d="M105-54c3-1 6 0 7.6 2.4" fill="none" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M62-46C66-41 73-41 77-45" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M54-60C60-72 78-72 84-60L77-62 77-54 70-60 66-53 62-60z" fill={cream} />
        <g data-part="ear">
          <path d="M30-60C40-72 54-64 52-48 49-32 40-20 28-18 16-26 18-48 30-60z" fill={furDeep} />
        </g>
      </g>
    </g>
  );
}
