import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Voice } from '../lib/voice.ts';
import { PlateSide, Steam } from './Food.tsx';
import { C } from './palette.ts';
import { Chef } from './people/Chef.tsx';
import { Person, type Look } from './people/Person.tsx';
import type { Stance } from './people/poses.ts';
import { REST } from './people/rig.ts';
import css from './Vocabulary.module.css';

/**
 * One picture per word, drawn on a 220 x 168 tile whose wall and ground carry on
 * past every side, so a card of any shape shows the whole subject. Each one is a
 * small scene that acts out its word: the meat wobbles, the egg is flipped, the pencil
 * crosses out a line. The movement is in the style sheet, switched on by data-lively.
 */

function Tile({ bg, ground, children }: { bg: string; ground: string; children: ReactNode }) {
  return (
    <>
      <rect x="-300" y="-400" width="820" height="980" fill={bg} />
      <rect x="-300" y="132" width="820" height="450" fill={ground} />
      {children}
    </>
  );
}

function Undercooked() {
  return (
    <Tile bg={C.coral} ground="#F08573">
      <ellipse cx="100" cy="134" rx="86" ry="15" fill={C.white} />
      <ellipse cx="100" cy="131" rx="66" ry="9" fill={C.steel} />
      <g className={css.wobble}>
        <path d="M34 112c-6-42 30-70 72-66 40 2 66 26 60 58-4 22-28 30-66 30-36 0-62-4-66-22z" fill="#B4642C" />
        <path d="M44 104c-2-28 26-48 60-46 30 2 52 18 50 42-2 18-24 24-56 24-30 0-52-6-54-20z" fill="#EDBD87" />
        <g className={css.raw}>
          <path d="M60 100c0-18 20-30 44-28 22 2 36 12 34 26-2 12-18 16-40 16-22 0-38-4-38-14z" fill="#E8697A" />
          <path d="M74 96c2-10 14-14 28-12 12 2 20 8 18 14-2 8-12 8-22 8-14 0-24-4-24-10z" fill="#C93A55" />
        </g>
        <path d="M50 74c6-9 16-15 27-18" stroke="#D9894A" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(182 84)">
        <path d="M-10-52a10 10 0 0 1 20 0v56a18 18 0 1 1-20 0z" fill={C.white} />
        <circle cy="18" r="11" fill={C.iceDeep} />
        <path className={css.mercury} d="M0 18V-8" stroke={C.iceDeep} strokeWidth="7" strokeLinecap="round" />
        <path d="M14-44h8M14-30h5M14-16h8" stroke={C.white} strokeWidth="4" strokeLinecap="round" />
      </g>
    </Tile>
  );
}

function Dish() {
  return (
    <Tile bg={C.basil} ground={C.basilDeep}>
      <circle className={css.breathe} cx="110" cy="84" r="70" fill={C.leaf} />
      <g transform="translate(110 132) scale(1.02)">
        <g className={css.hop}>
          <PlateSide hot />
        </g>
        <g className={css.cloche}>
          <path d="M-74-14c0-46 32-76 74-76s74 30 74 76z" fill={C.steelDeep} />
          <path d="M-54-24c4-26 18-44 38-52" stroke={C.white} strokeWidth="8" strokeLinecap="round" fill="none" />
          <rect x="-82" y="-19" width="164" height="10" rx="5" fill={C.steel} />
          <circle cy="-97" r="9" fill={C.steel} />
        </g>
      </g>
    </Tile>
  );
}

function Kitchen() {
  return (
    <Tile bg={C.ice} ground={C.iceMid}>
      <path d="M70-400h80V18l22 26H48l22-26z" fill={C.steelDeep} />
      <rect x="44" y="42" width="132" height="10" rx="4" fill={C.white} />
      <path d="M12 26h32M176 26h32" stroke={C.white} strokeWidth="6" strokeLinecap="round" />
      <g className={css.dangle} style={{ transformOrigin: '18px 26px' }}>
        <path d="M18 28v22" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M12 48h12v14H12z" fill={C.apricotDeep} />
      </g>
      <g className={css.dangle} style={{ transformOrigin: '30px 26px', animationDelay: '-0.3s' }}>
        <path d="M30 28v14" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="30" cy="48" r="7" fill={C.ink} />
      </g>
      <g className={css.dangle} style={{ transformOrigin: '188px 26px', animationDelay: '-0.6s' }}>
        <path d="M188 28v20" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M182 46h12l-2 18h-8z" fill={C.tomato} />
      </g>
      <g className={css.dangle} style={{ transformOrigin: '200px 26px' }}>
        <path d="M200 28v14" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="200" cy="50" r="9" fill="none" stroke={C.ink} strokeWidth="4" />
      </g>

      <path d="M52 78h52v20c0 6-4 10-10 10H62c-6 0-10-4-10-10z" fill={C.tomato} />
      <g className={css.lid}>
        <rect x="47" y="72" width="62" height="8" rx="4" fill={C.tomatoDeep} />
        <circle cx="78" cy="68" r="5" fill={C.ink} />
      </g>
      <path d="M44 86h10M102 86h10" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <g className={css.flip}>
        <path d="M130 88c4-12 28-12 32 0z" fill={C.butter} />
        <path d="M124 90c4-5 40-5 44 0z" fill={C.white} />
      </g>
      <g className={css.toss}>
        <path d="M120 88h52c0 14-6 20-14 20h-24c-8 0-14-6-14-20z" fill={C.ink} />
        <path d="M170 92l34-8" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
      </g>
      <Steam x={78} y={60} scale={0.5} />
      <g fill={C.apricotDeep} className={css.flames}>
        <path d="M66 116c0-6 5-8 6-12 5 4 7 8 6 12zM80 116c0-6 4-7 5-10 4 3 6 6 5 10zM134 116c0-6 5-8 6-12 5 4 7 8 6 12zM148 116c0-6 4-7 5-10 4 3 6 6 5 10z" />
      </g>
      <rect x="36" y="114" width="148" height="400" fill={C.white} />
      <rect x="36" y="114" width="148" height="9" fill={C.ink} />
      <rect x="54" y="138" width="112" height="78" rx="6" fill={C.night} />
      <path d="M66 148h30" stroke={C.dusk} strokeWidth="5" strokeLinecap="round" />
      <g fill={C.tomato}>
        <circle cx="66" cy="130" r="4" />
        <circle cx="86" cy="130" r="4" />
        <circle cx="134" cy="130" r="4" />
        <circle cx="154" cy="130" r="4" />
      </g>
    </Tile>
  );
}

function ChefAtWork({ lively, voice }: PictureProps) {
  return (
    <Tile bg={C.tomato} ground={C.tomatoDeep}>
      <circle cx="110" cy="92" r="66" fill={C.coral} />
      <g transform="translate(106 180) scale(.77)">
        <Chef stance={lively ? 'kiss' : 'proud'} voice={voice} />
      </g>
    </Tile>
  );
}

const WAITING_WOMAN: Look = {
  dir: 1,
  neck: [2, -86],
  face: 'translate(-9 -120)',
  skin: '#E2A67A',
  skinLine: '#C98A62',
  arm: { shoulder: [54, -30], sleeve: C.teal, edge: C.tealDeep, cuff: 0.9 },
  behind: (
    <path
      d="M-44-128c0-36 20-52 46-52s46 16 46 52c0 22 12 30 14 46-20 16-100 16-120 0 2-16 14-24 14-46z"
      fill={C.butter}
    />
  ),
  torso: (
    <>
      <path d="M-74 60v-104c0-32 24-46 54-50h36c30 4 54 18 54 50V60z" fill={C.teal} />
      <path d="M-12-104h28v24c-6 10-22 10-28 0z" fill="#C98A62" />
    </>
  ),
  head: <path d="M-30-124c0-22 14-34 32-34s32 12 32 34v8c0 22-14 34-32 34s-32-12-32-34z" fill="#E2A67A" />,
  hair: <path d="M-34-128c4-26 18-36 36-36s34 12 36 36c-10-14-22-18-36-18s-26 4-36 18z" fill={C.butterDeep} />,
};

/** Nothing on earth will hurry her. */
const SERENE: Stance = {
  pose: {
    ...REST,
    turn: 0.4,
    eyes: 0.1,
    smile: 0.9,
    nearX: 20,
    nearY: 0,
    nearTurn: -80,
    farX: -18,
    farY: 0,
    farTurn: 80,
  },
  near: 'fist',
  far: 'fist',
};

function Patience() {
  return (
    <Tile bg={C.dusk} ground={C.duskDeep}>
      <g transform="translate(174 46)">
        <circle r="29" fill={C.white} />
        <circle r="22" fill={C.icePale} />
        <path className={css.hour} d="M0 0V-13" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
        <path className={css.minute} d="M0 4V-18" stroke={C.tomato} strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="translate(92 144) scale(.78)">
        <Person look={WAITING_WOMAN} stance={SERENE} />
      </g>
      <path d="M-300 148h820v400h-820z" fill={C.icePale} />
      <path d="M-300 148h820v6h-820z" fill={C.white} />
    </Tile>
  );
}

function Offer() {
  return (
    <Tile bg={C.butter} ground={C.butterDeep}>
      <circle className={css.breathe} cx="128" cy="78" r="58" fill={C.butterPale} />
      <g className={css.give}>
        <path d="M-242 256L62 124" stroke={C.steel} strokeWidth="46" strokeLinecap="round" />
        <path d="M-242 254L62 122" stroke={C.white} strokeWidth="38" strokeLinecap="round" />
        <path d="M66 98l22 40" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
        <path
          d="M78 104c14-10 36-8 52-10 8 0 8 10 0 11l-16 2 40-6c9-1 10 11 1 12l-38 6 30-2c8 0 8 10 0 11l-30 4c-10 10-28 10-36 2z"
          fill={C.waiterSkin}
        />
        <ellipse cx="134" cy="94" rx="54" ry="8" fill={C.steelDeep} />
        <ellipse cx="134" cy="90" rx="54" ry="8" fill={C.white} />
        <path d="M108 86l6-34h42l6 34c-10 6-44 6-54 0z" fill={C.tomato} />
        <path d="M118 84l3-28M135 87V56M152 84l-3-28" stroke={C.tomatoDeep} strokeWidth="4" strokeLinecap="round" />
        <path d="M104 54c-6-12 6-20 14-18 4-14 30-14 34 0 10-2 20 8 14 18-8 6-54 6-62 0z" fill={C.blush} />
        <g className={css.cherry}>
          <circle cx="135" cy="24" r="8" fill={C.tomato} />
          <path d="M137 17c2-6 6-9 10-10" stroke={C.basilDeep} strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      </g>
      <g stroke={C.apricotDeep} strokeWidth="5" strokeLinecap="round" className={css.sparkles}>
        <path d="M190 40v14M183 47h14" />
        <path d="M200 78v10M195 83h10" />
        <path d="M66 34v12M60 40h12" />
      </g>
    </Tile>
  );
}

function FreeDrink() {
  return (
    <Tile bg={C.teal} ground={C.tealDeep}>
      <circle cx="104" cy="80" r="64" fill="#1D7A82" />
      <path
        d="M150 5l-29 5L104 62"
        stroke={C.tomato}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path d="M62 40h84l-12 106H74z" fill={C.white} opacity=".38" />
      <clipPath id="drink-glass">
        <path d="M66 60h76l-9 80c0 4-2 6-6 6H81c-4 0-6-2-6-6z" />
      </clipPath>
      <g clipPath="url(#drink-glass)">
        <g className={css.fill}>
          <path d="M60 66h90v90H60z" fill="#7CCBE8" />
          <ellipse cx="104" cy="66" rx="42" ry="6" fill="#B4E4F5" />
        </g>
      </g>
      <g fill={C.white} opacity=".85" className={css.bubbles}>
        <circle cx="90" cy="120" r="4" />
        <circle cx="112" cy="104" r="5" />
        <circle cx="98" cy="88" r="3.5" />
        <circle cx="122" cy="124" r="3" />
      </g>
      <path d="M76 82l5 44" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      <g transform="translate(146 46)">
        <circle r="21" fill={C.butter} />
        <circle r="16" fill={C.butterPale} />
        <path d="M0-16v32M-14-8l28 16M-14 8l28-16" stroke={C.butter} strokeWidth="3.5" />
      </g>
      <g transform="translate(172 106) rotate(12)">
        <g className={css.tag}>
          <path d="M0-40l24 22v54a6 6 0 0 1-6 6h-36a6 6 0 0 1-6-6v-54z" fill={C.butter} />
          <circle cy="-20" r="5" fill={C.teal} />
          <path d="M0-20c-8-20-26-24-34-18" stroke={C.white} strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cy="14" rx="9" ry="13" fill="none" stroke={C.ink} strokeWidth="6" />
        </g>
      </g>
    </Tile>
  );
}

function Receipt({ children }: { children?: ReactNode }) {
  return (
    <g>
      <path d="M-42-62h84V56l-10.5-8L21 56l-10.5-8L0 56l-10.5-8L-21 56l-10.5-8L-42 56z" fill={C.white} />
      <path d="M-14-48h28" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      {children}
    </g>
  );
}

function Coin({ x, y, order }: { x: number; y: number; order: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={css.coin} style={{ '--order': order } as CSSProperties}>
        <ellipse cy="4" rx="17" ry="7" fill={C.apricotDeep} />
        <ellipse rx="17" ry="7" fill={C.butter} />
        <ellipse rx="10" ry="3.5" fill={C.butterDeep} />
      </g>
    </g>
  );
}

function Bill() {
  return (
    <Tile bg={C.apricot} ground={C.apricotDeep}>
      <ellipse cx="110" cy="142" rx="88" ry="14" fill={C.ink} />
      <ellipse cx="110" cy="137" rx="88" ry="14" fill={C.inkSoft} />
      <g transform="translate(104 78) rotate(-5)">
        <g className={css.unroll}>
          <Receipt>
            <path
              d="M-28-28h26M14-28h14M-28-14h20M14-14h14M-28 0h28M14 0h14"
              stroke={C.steelDeep}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect x="-32" y="14" width="64" height="24" rx="6" fill={C.butter} />
            <path d="M-24 26h18M10 26h14" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
          </Receipt>
        </g>
      </g>
      <Coin x={178} y={140} order={0} />
      <Coin x={164} y={130} order={1} />
      <Coin x={160} y={122} order={2} />
    </Tile>
  );
}

function RemoveFromBill() {
  return (
    <Tile bg={C.ice} ground={C.iceMid}>
      <g transform="translate(94 86) scale(1.16) rotate(-4)">
        <Receipt>
          <path d="M-28-28h26M14-28h14M-28 24h26M14 24h14" stroke={C.steelDeep} strokeWidth="5" strokeLinecap="round" />
          <path d="M-28-2h30M14-2h14" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
          <path
            className={css.strike}
            pathLength="1"
            d="M-36 2C-12-8 10 4 36-6"
            stroke={C.tomato}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
        </Receipt>
      </g>
      <g className={css.write}>
        <g transform="translate(140 76) rotate(38)">
          <path d="M0 0l-9-22h18z" fill={C.butterPale} />
          <path d="M0 0l-4-9h8z" fill={C.tomato} />
          <path d="M-9-22h18v-62h-18z" fill={C.tomato} />
          <path d="M-9-84h18v-8a9 9 0 0 0-18 0z" fill={C.ink} />
          <path d="M-3-26v-52" stroke={C.coral} strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </Tile>
  );
}

function MakeSure() {
  return (
    <Tile bg={C.basil} ground={C.basilDeep}>
      <rect x="42" y="20" width="96" height="128" rx="10" fill={C.apricotDeep} />
      <rect x="51" y="32" width="78" height="108" rx="4" fill={C.white} />
      <rect x="68" y="12" width="44" height="18" rx="7" fill={C.ink} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke={C.basil} strokeWidth="6" className={css.ticks}>
          <path pathLength="1" d="M61 56l5 6 10-12" />
          <path pathLength="1" d="M61 84l5 6 10-12" />
          <path pathLength="1" d="M61 112l5 6 10-12" />
        </g>
        <path d="M88 57h30M88 85h30M88 113h22" stroke={C.steelDeep} strokeWidth="6" />
      </g>
      <g className={css.scan}>
        <path d="M172 116l22 26" stroke={C.ink} strokeWidth="14" strokeLinecap="round" />
        <circle cx="148" cy="88" r="36" fill={C.ink} />
        <circle cx="148" cy="88" r="27" fill={C.icePale} />
        <path
          d="M134 90l10 11 20-25"
          fill="none"
          stroke={C.basil}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M129 78a22 22 0 0 1 10-11" stroke={C.white} strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>
    </Tile>
  );
}

interface PictureProps {
  lively: boolean;
  voice: Voice | null;
}

const PICTURES: Record<string, (props: PictureProps) => ReactNode> = {
  'word-undercooked': Undercooked,
  'word-dish': Dish,
  'word-kitchen': Kitchen,
  'word-chef': ChefAtWork,
  'word-patience': Patience,
  'word-offer': Offer,
  'word-free-drink': FreeDrink,
  'word-bill': Bill,
  'word-remove': RemoveFromBill,
  'word-make-sure': MakeSure,
};

/** Every scene takes this long, so all its parts are back in place at the same moment. */
const SCENE_MS = 2400;

export function VocabularyPicture({ id, lively = false, voice = null }: { id: string } & Partial<PictureProps>) {
  // Once a scene has started it plays to the end, however short the word was.
  const [playing, setPlaying] = useState(lively);
  const started = useRef(0);
  if (lively && !playing) setPlaying(true);
  useEffect(() => {
    if (playing) started.current = performance.now();
  }, [playing]);
  useEffect(() => {
    if (lively || !playing) return;
    const played = performance.now() - started.current;
    const timer = setTimeout(() => setPlaying(false), SCENE_MS - (played % SCENE_MS));
    return () => clearTimeout(timer);
  }, [lively, playing]);

  const Picture = PICTURES[id];
  if (!Picture) return null;
  return (
    <svg viewBox="0 0 220 168" aria-hidden="true" className={css.picture} data-lively={playing || undefined}>
      <Picture lively={playing} voice={voice} />
    </svg>
  );
}
