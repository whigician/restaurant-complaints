"""Work out when every word is said and what the mouth does, for src/content/speech.json.

    python scripts/time-voices.py audio-lines.json src/content/speech.json --model <folder>

Runs the same lines through the same model as synthesize.py, but also asks the model how
long it holds each sound. Nothing is guessed from the recording: the lit words and the
moving lips on screen are as exact as the voice itself.

Needs kokoro-timed.onnx in the model folder: the ordinary model with its internal
durations as a second output. `--prepare` makes it (pip install onnx).
"""

import argparse
import json
import re
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro
from synthesize import CAST, RATE

STEP = 0.04  # one mouth shape every 40 ms

# The mouth shapes animators use (Preston Blair's set, lettered as in Rhubarb Lip Sync).
SHAPES = {
    "A": "pbm",  # lips closed
    "B": "tdnszkɡgŋʃʒðθhɪiɾxjʔ",  # teeth, most consonants and "ee"
    "C": "ɛeæɜɐəʌᵊ",  # open
    "D": "aɑ",  # wide open
    "E": "ɔɚɝɹr",  # half round
    "F": "uʊowʍ",  # small and round
    "G": "fv",  # teeth on the lower lip
    "H": "l",  # tongue up
}
SHAPE_OF = {sound: shape for shape, sounds in SHAPES.items() for sound in sounds}
SILENT = set(" ˈˌː.,!?;:—…\"“”()'’-")


def prepare(folder: Path) -> None:
    import onnx
    from onnx import TensorProto, helper

    model = onnx.load(str(folder / "kokoro-v1.0.onnx"))
    model.graph.node.append(helper.make_node("Cast", ["/encoder/Clip_output_0"], ["duration"], to=TensorProto.INT64))
    model.graph.output.append(helper.make_tensor_value_info("duration", TensorProto.INT64, None))
    onnx.save(model, str(folder / "kokoro-timed.onnx"))


def bare(phonemes: str) -> str:
    return "".join(sound for sound in phonemes if sound not in SILENT)


def split_by_word(spoken: str, words: list[str]) -> list[int]:
    """Which word each sound belongs to. The model runs small words together ("in the"),
    so the sounds of the words on their own are lined up with the sounds as spoken."""
    alone = [(sound, index) for index, word in enumerate(words) for sound in (word or "ə")]
    rows, columns = len(spoken) + 1, len(alone) + 1
    cost = np.zeros((rows, columns))
    cost[:, 0], cost[0, :] = np.arange(rows), np.arange(columns)
    for i in range(1, rows):
        for j in range(1, columns):
            a, b = spoken[i - 1], alone[j - 1][0]
            swap = 0 if a == b else 0.6 if SHAPE_OF.get(a) == SHAPE_OF.get(b) else 1.2
            cost[i, j] = min(cost[i - 1, j - 1] + swap, cost[i - 1, j] + 1, cost[i, j - 1] + 1)
    owner, i, j = [0] * len(spoken), rows - 1, columns - 1
    while i > 0:
        a, b = spoken[i - 1], alone[max(j - 1, 0)][0]
        swap = 0 if a == b else 0.6 if SHAPE_OF.get(a) == SHAPE_OF.get(b) else 1.2
        if j > 0 and np.isclose(cost[i, j], cost[i - 1, j - 1] + swap):
            owner[i - 1] = alone[j - 1][1]
            i, j = i - 1, j - 1
        elif np.isclose(cost[i, j], cost[i - 1, j] + 1):
            owner[i - 1] = alone[max(j - 1, 0)][1]
            i -= 1
        else:
            j -= 1
    return owner


class Voices:
    def __init__(self, folder: Path) -> None:
        self.kokoro = Kokoro(str(folder / "kokoro-timed.onnx"), str(folder / "voices-v1.0.bin"))

    def sounds(self, text: str) -> str:
        return bare(self.kokoro.tokenizer.phonemize(text, "en-us"))

    def say(self, text: str, voice: str, faster: float = 1.0):
        """The clip as synthesize.py makes it, with the time of each sound in it."""
        name, speed = CAST[voice]
        lead_in = "Listen. " if voice == "teacher" else ""
        style, _, batches = self.kokoro._prepare(lead_in + text, name, speed * faster, "en-us", False, 0.25, 0.1)
        samples, spoken = self.kokoro._create_batches(batches, style, speed * faster, True)
        samples = np.asarray(samples, dtype=np.float32)
        sounds = [(t.phoneme, t.start, t.end) for t in spoken]
        cut = 0
        if lead_in:
            window = int(0.01 * RATE)
            frames = samples[: len(samples) // window * window].reshape(-1, window)
            energy = np.sqrt(np.mean(frames**2, axis=1))
            loud = np.flatnonzero(energy > 0.04 * energy.max())
            cut = max(0, loud[int(np.argmax(np.diff(loud))) + 1] - 3) * window
            samples = samples[cut:]
            full_stop = next(i for i, (sound, _, _) in enumerate(sounds) if sound == ".")
            sounds = sounds[full_stop + 1 :]
        loud = np.flatnonzero(np.abs(samples) > 0.008)
        edge = int(0.06 * RATE)
        begin = max(0, loud[0] - edge)
        length = (min(len(samples), loud[-1] + edge * 2) - begin) / RATE
        shift = (cut + begin) / RATE
        return [(s, max(0.0, a - shift), min(length, b - shift)) for s, a, b in sounds if s not in SILENT], length


def track(voices: Voices, clip: dict, faster: float = 1.0) -> dict:
    spoken, length = voices.say(clip["text"], clip["voice"], faster)
    shown = clip["shown"].split()
    said = clip["text"].split()
    if len(said) != len(shown):
        said = shown
    owner = split_by_word("".join(s for s, _, _ in spoken), [voices.sounds(re.sub(r"[^\w’'-]", "", w)) for w in said])

    words: list[float] = []
    for index in range(len(shown)):
        own = [(a, b) for (_, a, b), word in zip(spoken, owner, strict=True) if word == index]
        start = own[0][0] if own else (words[-1] if words else 0)
        words += [round(start, 2), round(max(own[-1][1] if own else start, start), 2)]

    mouth = ["X"] * int(np.ceil(length / STEP))
    for sound, start, end in spoken:
        for frame in range(int(start / STEP), min(len(mouth), int(np.ceil(end / STEP)))):
            # Closed lips and round vowels are what people read, so they win a shared frame.
            shape = SHAPE_OF.get(sound, "B")
            if mouth[frame] == "X" or shape in "AFG":
                mouth[frame] = shape
    return {"words": words, "mouth": "".join(mouth), "length": length}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("lines", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--model", type=Path, default=Path("."))
    parser.add_argument("--prepare", action="store_true", help="make kokoro-timed.onnx first")
    args = parser.parse_args()
    if args.prepare:
        prepare(args.model)

    script = json.loads(args.lines.read_text())
    voices = Voices(args.model)
    clips = {}
    for clip in script["clips"]:
        said = {**clip, "text": clip["text"] if clip["text"][-1] in ".?!" else f"{clip['text']}."}
        clips[clip["id"]] = track(voices, said)

    # In the dialogue every line starts on its cue, some of them a little faster.
    cues, lines = script["track"]["lines"], {}
    by_id = {clip["id"]: clip for clip in script["clips"]}
    for index, cue in enumerate(cues):
        room = (cues[index + 1]["at"] if index + 1 < len(cues) else script["track"]["duration"]) - cue["at"] - 0.08
        found = clips[cue["id"]]
        if found["length"] > room:
            found = track(voices, by_id[cue["id"]], faster=found["length"] / room * 1.02)
        lines[cue["id"]] = found

    slim = lambda item: {"words": item["words"], "mouth": item["mouth"].rstrip("X")}  # noqa: E731
    rows = [f'    {json.dumps(k)}: {json.dumps(slim(v), separators=(",", ":"))}' for k, v in clips.items()]
    cue_rows = [f'    {json.dumps(k)}: {json.dumps(slim(v), separators=(",", ":"))}' for k, v in lines.items()]
    args.out.write_text(
        "{\n"
        + f'  "step": {STEP},\n'
        + '  "clips": {\n' + ",\n".join(rows) + "\n  },\n"
        + '  "dialogue": {\n' + ",\n".join(cue_rows) + "\n  }\n}\n"
    )
    print(len(clips), "clips and", len(lines), "lines of dialogue timed")


if __name__ == "__main__":
    main()
