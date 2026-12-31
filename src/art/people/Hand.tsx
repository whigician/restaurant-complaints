import { C } from '../palette.ts';

export type HandShape =
  | 'fist'
  | 'open'
  | 'flat'
  | 'point'
  | 'thumb'
  | 'pressed'
  | 'heart'
  | 'pad'
  | 'pen'
  | 'fork'
  | 'knife'
  | 'tray'
  | 'grip';

interface HandProps {
  shape: HandShape;
  skin: string;
  shade: string;
  /** The darkest skin tone, for the lines between fingers. */
  line: string;
  nails?: string;
}

type Finger = readonly [d: string, width: number];

/** Fingers are thick strokes with round ends, so they bend and overlap like fingers. */
function Fingers({ color, children }: { color: string; children: readonly Finger[] }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      {children.map(([d, width]) => (
        <path key={d} d={d} strokeWidth={width} />
      ))}
    </g>
  );
}

/**
 * One hand, wrist at (0, 0), fingers up, thumb on the left. Things it holds come with it.
 * It is a left hand that shows its palm; the other hand is its mirror image.
 */
export function Hand({ shape, skin, shade, line, nails }: HandProps) {
  const crease = { stroke: line, strokeWidth: 1.9, strokeLinecap: 'round', fill: 'none', opacity: 0.75 } as const;
  switch (shape) {
    case 'open':
      return (
        <g>
          <Fingers color={skin}>
            {[
              ['M-7.5-17C-9-25-11-31-12.5-36', 8.2],
              ['M-1-19C-1.4-28-2-35-2.4-41.5', 8.6],
              ['M5.4-18C6.6-26 7.6-32 8.8-38', 8.2],
              ['M10.8-14C13.4-20 15.4-24 17.6-28.4', 7.2],
              ['M-7-4C-13-8-18-13-21.4-19', 9],
            ]}
          </Fingers>
          <path d="M-10.5 3C-13-6-12.6-14-11-20L14-19C15-10 12.6-2 8 4 3 9-7 9-10.5 3z" fill={skin} />
          <path d="M8 4C12.6-2 15-10 14-19l-3 .2C11-9 7 0-4 6.4 1 8 5 7.2 8 4z" fill={shade} opacity=".5" />
          <path d="M-8-3C-5-9 0-12 9-11.6M-9.6-11C-3-15.6 3-17 10-16" {...crease} />
        </g>
      );
    case 'flat':
      return (
        <g>
          <Fingers color={shade}>{[['M22 5.4C30 6.6 35 6.6 40.4 6', 7.6]]}</Fingers>
          <Fingers color={skin}>
            {[
              ['M21-7.6C31-9.6 38-10.4 45.4-10.6', 7.8],
              ['M23-2C33-3 40-3.4 48.4-3.2', 8.2],
              ['M22 3C30 3.4 37 3.6 44 3', 7.8],
              ['M7-8C11-15 16-20 22.4-22', 8.6],
            ]}
          </Fingers>
          <path d="M-9 6C-12-4-4-12 7-12.4L24-11.6c5 5 4.6 14 0 18C15 11-3 13-9 6z" fill={skin} />
          <path
            d="M-9 6c6 7 24 5 33 .4 1.6-1.4 2.6-3.4 3-5.4C16 6 2 8-9.8 2.6-9.8 4-9.6 5-9 6z"
            fill={shade}
            opacity=".55"
          />
          <path d="M25-6.2l14-1.6M26-.2l15-.4M8-9C12-8 16-9 19-12" {...crease} />
        </g>
      );
    case 'point':
      return (
        <g>
          <Fingers color={skin}>{[['M-5-16C-5.6-26-5.6-34-5-42', 8.8]]}</Fingers>
          <path d="M-10.6 3C-14-7-12.6-18-6-20.6 2-24 14-22 15.4-14 16.4-6 13.6 1 8 5 2 9-7.6 9-10.6 3z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M2.4-19C3-15.6 3-12 2-9', 7.8],
              ['M9-18C9.8-14.6 9.6-11 8.4-8', 7.4],
              ['M14-14C14.6-11 14-8 12.6-5.6', 6.4],
            ]}
          </Fingers>
          <path d="M-1.6-15.6v7M5.8-16v7.6M11.8-13.6v6.4" {...crease} />
          <Fingers color={shade}>{[['M-8-3.6C-3-1.4 2-2 6.4-4.4', 8.8]]}</Fingers>
          <Fingers color={skin}>{[['M-8-5.2C-3-3 2-3.6 6.4-6', 8.4]]}</Fingers>
          {nails && <ellipse cx="-5" cy="-43.4" rx="2.7" ry="3.4" fill={nails} />}
        </g>
      );
    case 'thumb':
      return (
        <g>
          <path d="M-11 4C-15-6-13-19-6-22h13c8 0 11 6 10 13C16 2 9 8 2 8-4 8-9 7.6-11 4z" fill={skin} />
          <Fingers color={skin}>{[['M-6.6-16C-9-24-9.4-31-7-38.6', 9.6]]}</Fingers>
          <Fingers color={skin}>
            {[
              ['M3-19H13.6', 7.6],
              ['M3-12.4H15.4', 7.6],
              ['M3-5.8H14.4', 7.4],
              ['M2 .4H11.6', 6.8],
            ]}
          </Fingers>
          <path d="M4-15.6h11M4-9h12M4-2.8h10" {...crease} />
          <path d="M-9.6-14C-6-17-1-18 2-22" {...crease} />
          {nails && <ellipse cx="-6.6" cy="-39.4" rx="3" ry="3.6" fill={nails} />}
        </g>
      );
    case 'pressed':
      return (
        <g>
          <g transform="rotate(7) translate(5 1)">
            <path d="M-7 4C-9-12-7-28 1-43c3-4 8-2 8 3 2 16 2 32-3 44-3 5-11 5-13 0z" fill={shade} />
          </g>
          <path d="M-12 4C-15-12-9-28 0-44c3-4.6 8.6-2.6 8 3C8-26 9-10 5 3 2 9-9 10-12 4z" fill={skin} />
          <path d="M-2-34C-5-24-6-16-6-8M3.6-32C1.6-22 1-14 1-6" {...crease} />
          <Fingers color={skin}>{[['M-9-3C-8-11-4-17 1-21', 8]]}</Fingers>
          <path d="M-5.6-1C-4-8-1-13 3.4-17" {...crease} />
        </g>
      );
    case 'heart':
      return (
        <g transform="rotate(-64)">
          <path d="M-9 5C-13-6-11-17-8-21L12-20C16-12 15-2 10 4 5 9-6 10-9 5z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-5-18C-5.4-25-5.4-31-5-36.6', 8.2],
              ['M1.6-19C1.8-27 2-33 2.4-39', 8.4],
              ['M8-18C8.6-25 9-30 9.4-35.6', 8],
              ['M12.4-13C14-19 15-23.6 16-28.6', 7],
              ['M-6-6C-12-10-16-16-17-22.6', 8.6],
            ]}
          </Fingers>
          <path d="M-1.8-20v-13M5.2-20l.6-13M10.8-18l2-10" {...crease} />
        </g>
      );
    case 'pad':
      return (
        <g>
          {/* The palm is behind the pad, and the fingers come around its edge. */}
          <path d="M-15-25C-21-22-22-4-17 3-12 8 0 8 8 5L6-24z" fill={shade} />
          <g transform="translate(9 -17) rotate(-10)">
            <rect x="-22" y="-27" width="45" height="56" rx="5" fill={C.butterDeep} />
            <rect x="-22" y="-29" width="45" height="54" rx="5" fill={C.butter} />
            <path d="M-13-14h26M-13-4h26M-6 6h19" stroke={C.ink} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M-22-24a5 5 0 0 1 5-5h35a5 5 0 0 1 5 5v2h-45z" fill={C.tomato} />
            <Fingers color={skin}>
              {[
                ['M-25-6.6C-21-8-18-8-15-7', 7.4],
                ['M-26 .4C-21-.8-17-.8-13.4 .2', 7.6],
                ['M-25.4 7.4C-21 6.4-17 6.4-13.8 7.2', 7.4],
                ['M-24 14C-20.6 13.2-18 13.2-15.6 13.8', 6.6],
              ]}
            </Fingers>
            <path
              d="M-26.4-3.2C-22-4.4-19-4.4-15.4-3.6M-26.6 3.8C-22 2.8-18 2.8-14.4 3.6M-25.4 10.8C-22 10-19 10-15.4 10.6"
              {...crease}
            />
          </g>
        </g>
      );
    case 'pen':
      return (
        <g>
          <path d="M-2 7C-8 1-7-10-1-15 6-20 16-16 17-8 17.6 1 12 8 5 9 2 9.4 0 9-2 7z" fill={skin} />
          <path d="M20-35.4L-12.4 6.2" stroke={C.tomato} strokeWidth="6" />
          <path d="M20-35.4l-4 5.2" stroke={C.butterPale} strokeWidth="6" strokeLinecap="round" />
          <path d="M-10 8L-14.8 4.4-18.4 14z" fill={C.butterPale} />
          <path d="M-18.4 14l1.9-5 2.4 1.9z" fill={C.tomatoDeep} />
          {/* Thumb and first finger hold the pen, the others are folded under it. */}
          <Fingers color={skin}>
            {[
              ['M13-1C10 3 6 5.6 1.6 6.4', 7],
              ['M10-6C6-1 1.6 1.8-3 3', 7.2],
              ['M11-10C6-7.6 0-4-4.6 .6', 6.4],
              ['M7-14C1-13.6-4-9-7.6-2.4', 7.6],
            ]}
          </Fingers>
          <path d="M8.4-9.4C4-8-.6-4.6-3.6-.6M11.6-2.6C8 1.2 3.6 3.8-.6 4.8" {...crease} />
        </g>
      );
    case 'fork':
      return (
        <g>
          <path d="M-2 13L2-40" stroke={C.butterDeep} strokeWidth="4.6" strokeLinecap="round" />
          <g transform="rotate(5 2 -40)" fill="none" stroke={C.butterDeep} strokeWidth="3.8" strokeLinecap="round">
            <path d="M-7-60v12c0 7 5 9 9 9s9-2 9-9v-12M2-60v14" />
          </g>
          <path d="M-10 4C-14-6-11-17-2-18 8-19 14-13 13-5 12 3 7 8 1 8-4 8-8 7.6-10 4z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-6-13C0-15.6 5-15.6 9-13.6', 7.4],
              ['M-7-7C0-9.4 6-9.4 10-7.6', 7.4],
              ['M-6-1C0-3 5-3 9-1.4', 6.8],
            ]}
          </Fingers>
          <path d="M-5-10.2C0-12 6-12 9.6-10.4M-5-4C0-6 6-6 9.6-4.6" {...crease} />
          {nails && (
            <g fill={nails}>
              <circle cx="10" cy="-13.4" r="2.2" />
              <circle cx="11" cy="-7.4" r="2.2" />
            </g>
          )}
        </g>
      );
    case 'knife':
      return (
        <g>
          <path d="M-2 13L1-26" stroke={C.butterDeep} strokeWidth="5" strokeLinecap="round" />
          <path d="M-2-24C-4-44-1-58 6-66 10-54 9-38 6-24z" fill={C.steel} />
          <path d="M-10 4C-14-6-11-17-2-18 8-19 14-13 13-5 12 3 7 8 1 8-4 8-8 7.6-10 4z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-6-13C0-15.6 5-15.6 9-13.6', 7.4],
              ['M-7-7C0-9.4 6-9.4 10-7.6', 7.4],
              ['M-6-1C0-3 5-3 9-1.4', 6.8],
            ]}
          </Fingers>
          <path d="M-5-10.2C0-12 6-12 9.6-10.4M-5-4C0-6 6-6 9.6-4.6" {...crease} />
        </g>
      );
    case 'tray':
      return (
        <g>
          <Fingers color={shade}>
            {[
              ['M-4-10C-9-16-13-19-18-20', 7.6],
              ['M8-10C13-16 17-19 22-20', 7],
            ]}
          </Fingers>
          <path d="M-9 4C-12-4-10-13-2-15 8-17 14-11 12-3 10 4 5 8 0 8-4 8-8 7-9 4z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-3-11C-6-16-8-19-10-21', 7.6],
              ['M2-12C2-17 2-20 2-22', 7.8],
              ['M7-11C9-15 11-18 13-20', 7.2],
            ]}
          </Fingers>
        </g>
      );
    case 'grip':
      return (
        <g>
          <path d="M-13-2C-15-12-8-19 2-19 12-19 17-12 15-3 14 3 9 5 1 5-7 5-12 4-13-2z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-8-4C-9 1-9 4-8 7', 7.4],
              ['M-1-3C-1.4 3-1.4 6-1 9', 7.6],
              ['M6-3C6 2 6 5 5.6 8', 7.4],
              ['M12-4C12.6 0 12 3 11 5', 6.6],
            ]}
          </Fingers>
          <path d="M-4.6-2v7M2.6-1.6v8M9-2.4v7" {...crease} />
        </g>
      );
    default:
      return (
        <g>
          <path d="M-12 3C-15-7-11-17-2-18.6 8-20 15-14 14.6-5 14 4 8 9 0 9-6 9-10.6 7.6-12 3z" fill={skin} />
          <Fingers color={skin}>
            {[
              ['M-8-12C-9-16-8-19-6.4-21', 7.4],
              ['M-1-14C-1.6-18-1-21 .4-23', 7.6],
              ['M6-13.6C5.8-17.6 6.6-20 7.8-21.6', 7.2],
              ['M12-10.4C12.4-13.6 13-15.6 14-17', 6.4],
            ]}
          </Fingers>
          <path d="M-4.6-13.6v-6M2.6-14.6v-6M9.2-12.6l.6-5" {...crease} />
        </g>
      );
  }
}
