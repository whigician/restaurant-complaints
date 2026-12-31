/**
 * The shape of a lesson. Everything a learner reads or hears lives in a file
 * that satisfies these types; the reader and the activities never hard-code copy.
 */

/** Field color of a slide. Runs cold to hot, like the dish in the story. */
export type Tone = 'ice' | 'dusk' | 'teal' | 'basil' | 'butter' | 'apricot' | 'tomato';

export type SlideId = 'cover' | 'warm-up' | 'watch' | 'quiz' | 'vocabulary' | 'language' | 'practice';

export type Voice = 'customer' | 'waiter' | 'tenant' | 'neighbor' | 'wilson' | 'simge' | 'teacher';

/** One spoken line. `id` is also the name of its clip in `public/audio`. */
export interface Line {
  id: string;
  voice: Voice;
  text: string;
  /** Spelling for the speech model only, when the written form is misread. */
  say?: string;
}

/** A line of the video. `at` is in seconds from the start of the lesson clip. */
export interface TimedLine extends Line {
  at: number;
}

export interface TeacherCue {
  aim: string;
  steps: string[];
}

export interface SlideMeta {
  id: SlideId;
  title: string;
  note: string;
  tone: Tone;
  cue: TeacherCue;
}

export interface MatchPair {
  id: string;
  prompt: Line;
  reply: Line;
  /** Other pairs whose reply would also be a good answer here. It is never offered as a wrong one. */
  alsoFits?: string[];
}

export interface MatchSet {
  id: string;
  tab: string;
  promptName: string;
  replyName: string;
  pairs: MatchPair[];
  /** Label of the button that moves on to the next pair. */
  next: string;
  done: string;
}

interface QuestionBase {
  id: string;
  /** When the video stops for this question, in clip seconds. */
  at: number;
  /** Where "Watch that part again" goes back to. */
  replayFrom: number;
  prompt: string;
  hint: string;
  explain: string;
  /** The answer in a word or two, for the bill at the end. */
  short: string;
}

interface ChoiceQuestion extends QuestionBase {
  kind: 'choice';
  options: string[];
  answer: number;
}

interface BlankQuestion extends QuestionBase {
  kind: 'blank';
  /** Text on either side of the gap. */
  before: string;
  after: string;
  accept: string[];
}

interface TruthQuestion extends QuestionBase {
  kind: 'truth';
  answer: boolean;
}

export type Question = ChoiceQuestion | BlankQuestion | TruthQuestion;

export interface VideoClip {
  youtubeId: string;
  title: string;
  channel: string;
  /** Where the conversation starts and ends inside the full video, in seconds. */
  start: number;
  end: number;
  /** The same talk in our own voices, for the cartoon. */
  audio: string;
  lines: TimedLine[];
  questions: Question[];
}

export interface VocabularyItem extends Line {
  meaning: string;
}

export type Mood = 'sorry' | 'happy' | 'upset';

export interface PhraseGroup {
  id: string;
  title: string;
  note: string;
  mood: Mood;
  speaker: 'waiter' | 'customer';
  lead: Line;
  phrases: Line[];
}

export interface OrderSet {
  id: string;
  tab: string;
  sentences: Line[];
  done: string;
}

export interface Lesson {
  title: string;
  course: string;
  level: string;
  unit: string;
  lesson: string;
  intro: string;
  slides: SlideMeta[];
  opener: Line;
  matchSets: MatchSet[];
  video: VideoClip;
  vocabulary: VocabularyItem[];
  phraseGroups: PhraseGroup[];
  orderSets: OrderSet[];
}
