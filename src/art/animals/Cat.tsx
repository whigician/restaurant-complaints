import { useEffect, useRef, type RefObject } from 'react';
import { Spring } from '../../motion/spring.ts';
import { useFrames } from '../../motion/useFrames.ts';
import { useGaze, type Sight } from '../../motion/useGaze.ts';
import { useParts } from '../../motion/useParts.ts';
import { C } from '../palette.ts';

const coat = '#2F1B3A';
const coatLight = '#5B4470';
const bib = '#FFF9F2';
const bibDeep = '#DCD3E4';

interface CatProps {
  /** Where the food is, from -1 (left) to 1 (right) and from -1 (up) to 1 (down). */
  look?: readonly [x: number, y: number];
  /** Something that moves by itself, and is more interesting than that. */
  watch?: RefObject<Sight | null>;
  /** Follows the pointer, as cats do. */
  curious?: boolean;
  /** Goes up when somebody touches her. */
  poke?: number;
}

/** The cat of the house. Black and white like the waiter, with the same bow tie. y = 0 is the floor. */
export function Cat({ look = [0.7, -0.7], watch, curious = false, poke = 0 }: CatProps) {
  const root = useRef<SVGGElement>(null);
  const pointer = useGaze(root, curious);
  const parts = useParts(root);
  const rig = useRef({
    x: new Spring(look[0], 60, 11),
    y: new Spring(look[1], 60, 11),
    jump: new Spring(0, 190, 13),
    squash: new Spring(0, 260, 13),
    ears: new Spring(0, 240, 14),
    pupil: new Spring(1, 90, 14),
    fluff: new Spring(0, 40, 8),
    scared: 0,
    blinkAt: 2,
    twitchAt: 3,
  });

  useEffect(() => {
    if (!poke) return;
    const { jump, ears, squash, fluff } = rig.current;
    jump.speed -= 760;
    squash.speed += 5;
    ears.speed += 460;
    fluff.speed += 9;
    rig.current.scared = 1.2;
  }, [poke]);

  useFrames(root, (now, seconds) => {
    const cat = rig.current;
    cat.scared = Math.max(cat.scared - seconds, 0);
    const scared = cat.scared > 0;
    const sight = watch?.current ?? pointer();
    const x = cat.x.step(sight ? Math.max(Math.min(sight.x, 1), -1) : look[0], seconds);
    const y = cat.y.step(sight ? Math.max(Math.min(sight.y, 1), -1) : look[1], seconds);
    const breath = Math.sin(now * 2.1);
    if (now > cat.twitchAt) {
      cat.twitchAt = now + 2.5 + Math.random() * 4;
      cat.ears.speed += 170;
    }
    if (now > cat.blinkAt + 0.3) cat.blinkAt = now + 2 + Math.random() * 4;
    const lids = now > cat.blinkAt && !scared ? Math.abs(Math.cos(((now - cat.blinkAt) / 0.3) * Math.PI)) : 1;

    const jump = Math.min(cat.jump.step(0, seconds), 0);
    const squash = cat.squash.step(0, seconds) * 0.02;
    const ears = cat.ears.step(scared ? 16 : 0, seconds);
    const wide = cat.pupil.step(scared ? 1.7 : 1.15, seconds);
    const fluff = Math.max(cat.fluff.step(scared ? 1 : 0, seconds), 0);
    const set = (part: string, name: string, value: string) => parts.current[part]?.setAttribute(name, value);
    set(
      'cat',
      'transform',
      `translate(0 ${jump.toFixed(1)}) scale(${(1 - squash).toFixed(3)} ${(1 + squash + breath * 0.006).toFixed(3)})`,
    );
    set('shadow', 'transform', `scale(${(1 + jump / 180).toFixed(3)} 1)`);
    set(
      'head',
      'transform',
      `translate(${(x * 5).toFixed(2)} ${(y * 3 - breath * 0.8).toFixed(2)}) rotate(${(x * 7 + y * 5).toFixed(2)} 8 -108)`,
    );
    set('face', 'transform', `translate(${(x * 7 - 3).toFixed(2)} ${(y * 5 + 2).toFixed(2)})`);
    set('leftEar', 'transform', `rotate(${(-ears).toFixed(2)} -14 -146)`);
    set('rightEar', 'transform', `rotate(${(ears * 0.7).toFixed(2)} 32 -148)`);
    for (const side of ['left', 'right']) {
      set(`${side}Eye`, 'ry', (9.2 * Math.max(lids, 0.08)).toFixed(2));
      set(`${side}Pupil`, 'rx', (2.7 * wide * (lids > 0.3 ? 1 : 0)).toFixed(2));
      set(`${side}Pupil`, 'cx', (x * 2).toFixed(2));
      set(`${side}Glint`, 'opacity', lids > 0.5 ? '1' : '0');
    }
    // The tail has a mood of its own.
    const wave = Math.sin(now * (scared ? 0.4 : 1.7)) * (1 - fluff);
    const tip = Math.sin(now * 1.7 - 1.1) * (1 - fluff);
    const tail = `M-30-12C${-66 - fluff * -14} ${-2 - fluff * 40} ${-84 + wave * 10 + fluff * 22} ${-34 - fluff * 60} ${-72 + tip * 18 + fluff * 26} ${-62 + wave * 6 - fluff * 74}`;
    set('tail', 'd', tail);
    set('tail', 'stroke-width', (15 + fluff * 13).toFixed(1));
    set('tailTip', 'd', tail);
    set('tailTip', 'stroke-width', (15 + fluff * 13).toFixed(1));
  });

  return (
    <g ref={root}>
      <g data-part="shadow">
        <ellipse cx="2" cy="2" rx="58" ry="7" fill={C.ink} opacity=".16" />
      </g>
      <g data-part="cat">
        <path
          data-part="tail"
          d="M-30-12C-66-2-84-34-72-62"
          fill="none"
          stroke={coat}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          data-part="tailTip"
          d="M-30-12C-66-2-84-34-72-62"
          fill="none"
          stroke={bib}
          strokeWidth="15"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="0.13 1"
          strokeDashoffset="-0.9"
        />
        <path d="M-38 0C-56-14-52-62-28-92-14-108 24-108 34-88 44-60 48-28 44 0z" fill={coat} />
        <path d="M34-88C44-60 48-28 44 0h-7C42-30 38-60 28-90z" fill={coatLight} />
        <path d="M4-100C22-106 36-94 36-72 35-54 27-44 18-40 6-52-2-78 4-100z" fill={bib} />
        <path d="M4-100C0-78 6-54 18-40 14-38 10-38 8-40-2-54-6-80 4-100z" fill={bibDeep} />
        <path d="M-40-4C-52-34-34-58-12-54 8-50 14-26 6-2z" fill={coat} />
        <path
          d="M-34-40C-26-52-10-54 0-44 8-35 9-20 6-6"
          fill="none"
          stroke={coatLight}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M-22 0C-26-10-16-14 0-13 10-12 14-6 12 0z" fill={bib} />
        <path d="M-6-8v7M3-8v7" stroke={bibDeep} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M13-44C12-30 13-16 14-6h16C32-20 33-36 32-50 28-58 15-56 13-44z" fill={coat} />
        <path d="M31-6C32.4-20 33-34 32-46" fill="none" stroke={coatLight} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M13 0C12-12 18-15 23-15S35-12 34 0z" fill={bib} />
        <path d="M32 0C32-12 36-14 41-14S52-11 51 0z" fill={bib} />
        <path d="M20-7v6M27-7v6M39-6v5M45-6v5" stroke={bibDeep} strokeWidth="2.4" strokeLinecap="round" />

        <g data-part="head">
          <g data-part="leftEar">
            <path d="M-26-134C-30-152-28-168-22-174-12-170 0-158 4-148z" fill={coat} />
            <path d="M-20-142C-23-152-22-160-19-164-13-160-7-154-4-148z" fill="#E98C93" />
          </g>
          <g data-part="rightEar">
            <path d="M44-134C48-152 46-168 41-174 31-170 20-160 16-149z" fill={coat} />
            <path d="M38-143C41-153 40-161 38-165 32-161 26-155 24-149z" fill="#E98C93" />
          </g>
          <path d="M-30-120C-34-142-14-156 9-156S52-142 48-120C46-102 30-92 9-92S-27-102-30-120z" fill={coat} />
          <path
            d="M36-149C46-143 50-132 48-120 46-102 30-92 9-92 28-96 40-106 42-121 43-133 41-142 36-149z"
            fill={coatLight}
          />
          <g data-part="face">
            <path
              d="M10-146C13-134 16-128 22-121 32-119 38-112 36-104 32-95 20-92 9-92S-14-95-18-104C-20-112-14-119-4-121 3-128 7-134 10-146z"
              fill={bib}
            />
            <g transform="translate(-9 -124)">
              <ellipse data-part="leftEye" rx="8.4" ry="9.2" fill="#D5E36B" />
              <ellipse data-part="leftPupil" rx="3" ry="7.4" fill={C.ink} />
              <circle data-part="leftGlint" cx="2.4" cy="-3.4" r="2" fill={C.white} />
            </g>
            <g transform="translate(28 -124)">
              <ellipse data-part="rightEye" rx="7.8" ry="9.2" fill="#D5E36B" />
              <ellipse data-part="rightPupil" rx="3" ry="7.4" fill={C.ink} />
              <circle data-part="rightGlint" cx="2.4" cy="-3.4" r="2" fill={C.white} />
            </g>
            <path
              d="M5-114h10c2 0 2.6 2 1.2 3.4L11.6-106.4c-.8.8-2.4.8-3.2 0L3.8-110.6C2.4-112 3-114 5-114z"
              fill="#E98C93"
            />
            <path
              d="M10-106v3C9-98 1-97-2-101M10-103C11-98 19-97 22-101"
              fill="none"
              stroke={coat}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M-20-110L-44-114M-20-105L-43-102M38-110L62-114M38-105L61-102"
              stroke={bibDeep}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        </g>
        <path d="M-6-93C2-86 22-86 30-93" fill="none" stroke={C.tomatoDeep} strokeWidth="6" strokeLinecap="round" />
        <path
          d="M13-86C5-94-3-94-5-91-7-87-6-80-4-78 0-76 7-80 13-86zM13-86C21-94 29-94 31-91 33-87 32-80 30-78 26-76 19-80 13-86z"
          fill={C.tomato}
        />
        <circle cx="13" cy="-86" r="4.4" fill={C.tomatoDeep} />
      </g>
    </g>
  );
}
