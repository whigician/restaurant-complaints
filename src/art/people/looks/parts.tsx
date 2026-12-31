import type { ReactNode } from 'react';

export interface Tones {
  skin: string;
  light: string;
  shade: string;
  line: string;
}

/** The round head most people here have: skin, shade at the back and lamp light in front. */
export function RoundHead({ skin, light, shade }: Tones) {
  return (
    <>
      <path
        d="M-38-12C-40-42-20-55 4-55 28-55 40-41 40-18 40-11 38.5-8 39.5-2 42 8 41 20 35 31 28 44 18 50 9.5 50-10 50-29 41-34 20-37 8-38 0-38-12z"
        fill={skin}
      />
      <path
        d="M-38-12C-38 0-37 8-34 20-29 41-10 50 9.5 50 17 50 25 45 31.5 36.5 21 43 5 43-8 35-23 26-29 6-29-20c-5 0-9 3-9 8z"
        fill={shade}
        opacity=".42"
      />
      <path
        d="M26-49C35-43 40-33 40-18 40-11 38.5-8 39.5-2 42 8 41 20 35 31 33 35 30.5 38 28 41 33 32 35.5 23 35.5 14 35.5 5 33 0 34-7 35.5-22 33-38 26-49z"
        fill={light}
      />
    </>
  );
}

export function RoundEar({ skin, line }: Tones) {
  return (
    <>
      <path d="M-30-4C-39-11-47-4-45 5-43.5 14-37 19-31 16z" fill={skin} />
      <path d="M-39.5 1C-36 0-34 4-36.5 9" fill="none" stroke={line} strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

export function SmallNose({ light, line }: Tones) {
  return (
    <>
      <path d="M17 6C20 9 23 12 24 14 24.5 17 21.5 18.5 18 17.5 15.5 16.5 15 11 17 6z" fill={light} opacity=".9" />
      <path
        d="M20.5 8.5C24.5 12 27 16 22.5 19 19.5 20.5 16 19.5 13.5 17.5"
        fill="none"
        stroke={line}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </>
  );
}

/** A plain top with round shoulders. What makes it special goes on top. */
export function Top({
  color,
  shade,
  light,
  children,
}: {
  color: string;
  shade: string;
  light?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <path d="M-66 60C-64 24-62-22-61-52-59-78-40-90-18-95L20-95C42-90 60-78 61-52 62-22 64 24 66 60z" fill={color} />
      <path d="M-66 60C-64 24-62-22-61-52-60-62-57-70-51-76-49-30-52 20-50 60z" fill={shade} opacity=".7" />
      {light && <path d="M51-76C57-70 60-62 61-52 62-22 64 24 66 60h-6C58 20 56-40 51-76z" fill={light} />}
      {children}
    </>
  );
}

export const Neck = ({ shade }: Tones) => <path d="M-13-124h27v36c-7 9-20 9-27 0z" fill={shade} />;
