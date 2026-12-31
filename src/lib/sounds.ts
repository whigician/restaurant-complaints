/**
 * Interface sounds, made with Web Audio so there is nothing to download.
 * Right answers ring the service bell on the pass.
 */
let context: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean): void {
  muted = value;
}

function audio(): AudioContext | null {
  if (muted || typeof AudioContext === 'undefined') return null;
  context ??= new AudioContext();
  void context.resume();
  return context;
}

function tone(
  ctx: AudioContext,
  frequency: number,
  at: number,
  length: number,
  volume: number,
  type: OscillatorType = 'sine',
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + length);
}

/** Service bell: a struck fundamental with inharmonic partials. */
export function ding(): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  tone(ctx, 2093, now, 1.1, 0.12);
  tone(ctx, 4310, now, 0.5, 0.05);
  tone(ctx, 6120, now, 0.25, 0.025);
}

/** A dull tap for "not yet". Short and quiet, never a buzzer. */
export function thud(): void {
  const ctx = audio();
  if (!ctx) return;
  tone(ctx, 150, ctx.currentTime, 0.16, 0.22, 'triangle');
  tone(ctx, 98, ctx.currentTime + 0.05, 0.18, 0.18, 'triangle');
}

/** A short stretch of filtered noise: the base of everything made of paper or cloth. */
function rustle(
  ctx: AudioContext,
  { length, from, to, volume, grain }: { length: number; from: number; to: number; volume: number; grain?: number },
) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const step = !grain || Math.sin((i / ctx.sampleRate) * 2 * Math.PI * grain) > -0.2 ? 1 : 0.15;
    data[i] = (Math.random() * 2 - 1) * step;
  }
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, now);
  filter.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + length * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

/** Paper leaving the ticket printer. */
export function print(): void {
  const ctx = audio();
  if (ctx) rustle(ctx, { length: 0.42, from: 2600, to: 2400, volume: 0.06, grain: 38 });
}

/** The tablecloth between two slides. Barely there. */
export function swish(): void {
  const ctx = audio();
  if (ctx) rustle(ctx, { length: 0.6, from: 500, to: 1700, volume: 0.035 });
}

/** Three bells, for finishing something. */
export function fanfare(): void {
  const ctx = audio();
  if (!ctx) return;
  [1568, 2093, 2637].forEach((frequency, index) => {
    tone(ctx, frequency, ctx.currentTime + index * 0.13, 0.9, 0.1);
    tone(ctx, frequency * 2.06, ctx.currentTime + index * 0.13, 0.3, 0.03);
  });
}
