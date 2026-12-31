# Restaurant Complaints

An interactive A2 English lesson for Boston English Center: seven slides about sending back a cold plate of pasta, politely.

**Live demo:** <https://restaurant-complaints-i53a.vercel.app>

![A waiter serves a covered dish and lifts the lid: the pasta is cold. He is sorry, and the customer has something to say. Then a tablecloth is pulled across the screen, and the next slide is there.](docs/images/story.webp)

More: a [user guide](docs/user-guide.md) for teachers and students, with pictures.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # lint, tests, production build into dist/
```

Node 22.12 or newer (22, 24 or 26). The build is a static site: import the repository in Vercel or Netlify and there is nothing to fill in.

## Approach

The reader keeps its structure: top bar with Previous and Next, numbered slides on the right, drawing, dark mode, full screen, teacher cue, scoreboard, `?slide=3` links. Everything inside it follows four rules:

1. **Color is temperature.** The dish arrives cold and comes back hot, so the slides run from ice blue to tomato red. The lesson ends in the restaurant where it began: the room is warm now, and the plate is hot, but only when all the work is done.
2. **One cast, one story.** The same waiter, customer, chef and cat come back through the lesson. They react to the food, to each other, to the voices, and to being touched.
3. **White has the problem, yellow helps.** Complaints are white bubbles, answers are yellow ones.
4. **A solid edge means “press me”.** Anything without one only shows information.

## Decisions

- **One clock, two players.** The YouTube video and a cartoon of the same dialogue sit behind the same small interface (`activities/video/drivers.ts`), so the script and the questions follow either one. If a school blocks YouTube, the lesson still works. If the video breaks off halfway, the player tries to reconnect at the same second, and otherwise offers the cartoon from there. Until the video has started, the drawn scene stays in place of YouTube's black box when a learner jumps to a question.
- **Questions print beside the video, not on top of it.** YouTube does not allow anything over its player, and a ticket is easier to read on a phone. Each one appears between two lines, never in the middle of a sentence.
- **Slides respond to their own space, not the window.** With container queries, hiding the slide list or turning a tablet needs no extra code. On large classroom screens everything scales up.
- **Every person starts from one shape.** The waiter is tall and narrow, the customer is all circles, the chef is a barrel. You know them by their outline, and the detail is where people look first: the face.
- **Audio files, not the browser's voice.** Every line sounds the same on every device.
- **A slide that cannot be downloaded does not break the lesson.** Slides load one by one. If one fails, an empty plate and a “Try again” button take its place, and the rest of the reader keeps working (`slides/SlideBoundary.tsx`).
- **Only what is needed is loaded.** A first visit downloads about 340 KB. The other slides follow once the cover is on screen, a voice is fetched when it is first played, and nothing is requested from YouTube until the video is used. Browsers keep the built files between visits (`vercel.json`, `netlify.toml`).
- **Nothing depends on dragging, color or sound alone.** Exercises also work by pressing and by keyboard, and feedback is always in words. When a button goes away after it is pressed, keyboard focus moves to the nearest place marked for it (`useKeepFocus` in `reader/hooks.ts`).
- **No answer is free, and no good answer is wrong.** Matching always offers at least three replies: when they run out, used ones come back. A reply that would also fit is never offered as a wrong one (`activities/matching/choices.ts`).

## Motion

Things are served, not faded in: they come from somewhere, have weight, and need a moment to settle.

- **A tablecloth changes the slide.** It is pulled at the height where you pressed, and everything on the new slide sets off as the cloth passes it (`reader/Cloth.tsx`, `motion/Entrance.tsx`).
- **The people are puppets, not pictures.** A pose is a set of numbers, and springs carry the joints from one pose to the next (`art/people/`). A new person is one more file in `looks/`: the poses, the lips and the blinking come for free. When the waiter turns around, he is not a mirrored picture: he looks first, his face passes through a front view, and his feet step around (`art/people/morph.ts`).
- **Scenes are scripts.** The first slide and the ending are lists of moments with a time each (`art/dining/story.ts`), so a change of timing is a change of one number.
- **The voices drive the picture.** `content/speech.json` knows when every word and every mouth shape starts, so lips, gestures and the marker under the text follow the real recording.
- **The kitchen answers back.** On the last slide the chef gives the tips and reacts to every check, and the customer says the finished sentence (`art/Crew.tsx`).
- **It can be switched off.** With reduced motion set on the device, everything is simply there.

## Structure

```
src/
  content/      the whole lesson as typed data: change the words here, not in components
  reader/       the frame around any lesson: bar, slide list, paging, drawing. App.tsx hands it the lesson
  activities/   the exercises, one folder each: matching, word order, video quiz. Their content comes in as props
  slides/       one component per slide, putting the two above together
  art/          the illustrations, as SVG components that react to what happens:
                people/ and animals/ are the cast, dining/ and neighbors/ are the sets
  motion/       how things move: springs, entrances, pendulums, journeys
  ui/  lib/     buttons, bubbles, scoreboard; progress, speech, sounds
```

Rules and drawing are kept apart where an exercise has real logic: `useClip.ts` (playing the clip), `useVideoQuiz.ts` (its questions), `useWordOrder.ts` (moving, checking, hints) and `useMatching.ts` (choosing, feedback, what comes next) hold the rules and draw nothing; the components beside them draw.

Built with React 19, TypeScript, Vite, CSS Modules, Motion and dnd kit. Tested with Vitest and Testing Library.

## How it was made

I made this lesson with AI tools: Claude Code wrote much of the code and the tests, and I improved the characters and scenes with Claude Design. I decided the direction, tried every version in the browser, and sent back what was not good enough: a waiter who turned around like a sheet of paper, a picture that was cut off between phone and tablet size, a button that did nothing.

## Content

The wording is the deck's. Grammar slips in the noise dialogue are corrected, because learners copy what they read (“until it is repairs” is now “until it is repaired”), and spelling is American throughout. To change a line, edit `src/content/lesson.ts`, then rebuild its audio and its timing with the steps at the top of `scripts/synthesize.py` and `scripts/time-voices.py`.

## Credits

Video: [Complaining at a Restaurant](https://www.youtube.com/watch?v=xrjELw1ZKe8) by Speak English with Lingbird, shown in YouTube's own player. Voices: [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). Fonts: Gabarito and Atkinson Hyperlegible Next (OFL). Icons: Lucide (ISC). Illustrations drawn for this lesson.
