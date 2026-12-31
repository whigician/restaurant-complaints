"""Generate the lesson's audio with Kokoro-82M (Apache 2.0), an open speech model.

    pip install kokoro-onnx soundfile numpy        # ffmpeg must be on PATH
    # model files: github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
    node scripts/list-audio.ts > audio-lines.json
    python scripts/synthesize.py audio-lines.json public/audio --model <folder>

Each line becomes one clip. The dialogue is also mixed into a single track with
the same timing as the video, so the cartoon shares the video's cues.
"""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

RATE = 24_000

# voice, speed. Slower than natural speech, for A2 listeners.
CAST = {
    "customer": ("af_heart", 0.95),
    "waiter": ("am_michael", 0.98),
    "tenant": ("am_puck", 0.95),
    "neighbor": ("af_bella", 0.95),
    "wilson": ("am_fenrir", 0.95),
    "simge": ("af_sarah", 0.95),
    "teacher": ("af_heart", 0.82),
}


def trim(samples: np.ndarray, pad: float = 0.06) -> np.ndarray:
    """Cut silence at both ends, keep a short breath, fade the edges."""
    loud = np.flatnonzero(np.abs(samples) > 0.008)
    if loud.size:
        edge = int(pad * RATE)
        samples = samples[max(0, loud[0] - edge) : loud[-1] + edge * 2]
    fade = min(int(0.012 * RATE), len(samples) // 2)
    ramp = np.linspace(0, 1, fade)
    samples = samples.copy()
    samples[:fade] *= ramp
    samples[-fade:] *= ramp[::-1]
    return samples


def last_phrase(samples: np.ndarray) -> np.ndarray:
    """Return what follows the longest pause. Single words are spoken after a
    lead-in ("Listen. Dish.") because the model is unsteady on a lone word."""
    window = int(0.01 * RATE)
    frames = samples[: len(samples) // window * window].reshape(-1, window)
    energy = np.sqrt(np.mean(frames**2, axis=1))
    loud = np.flatnonzero(energy > 0.04 * energy.max())
    gaps = np.diff(loud)
    after_pause = loud[int(np.argmax(gaps)) + 1]
    return samples[max(0, after_pause - 3) * window :]


def level(samples: np.ndarray, target_rms: float = 0.085) -> np.ndarray:
    """Match loudness across voices without clipping."""
    voiced = samples[np.abs(samples) > 0.01]
    rms = float(np.sqrt(np.mean(voiced**2))) if voiced.size else 1.0
    gain = min(target_rms / rms, 0.95 / float(np.max(np.abs(samples))))
    return samples * gain


def write_mp3(samples: np.ndarray, path: Path, bitrate: str) -> None:
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, samples, RATE)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-ac", "1", "-b:a", bitrate, str(path)],
            check=True,
        )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("lines", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--model", type=Path, default=Path("."))
    parser.add_argument("--only", default="", help="regenerate clips whose id starts with this")
    args = parser.parse_args()

    script = json.loads(args.lines.read_text())
    args.out.mkdir(parents=True, exist_ok=True)
    kokoro = Kokoro(str(args.model / "kokoro-v1.0.onnx"), str(args.model / "voices-v1.0.bin"))

    def speak(text: str, voice: str, faster: float = 1.0) -> np.ndarray:
        name, speed = CAST[voice]
        lead_in = "Listen. " if voice == "teacher" else ""
        samples, _ = kokoro.create(lead_in + text, voice=name, speed=speed * faster, lang="en-us")
        samples = np.asarray(samples, dtype=np.float32)
        return level(trim(last_phrase(samples) if lead_in else samples))

    by_id = {clip["id"]: clip for clip in script["clips"]}
    for clip in script["clips"]:
        if not clip["id"].startswith(args.only):
            continue
        text = clip["text"] if clip["text"][-1] in ".?!" else f"{clip['text']}."
        write_mp3(speak(text, clip["voice"]), args.out / f"{clip['id']}.mp3", "64k")

    if args.only:
        return

    # The dialogue track: every line starts on its cue, and is sped up slightly
    # (never slowed) when it would run into the next one.
    track = script["track"]
    mix = np.zeros(int(track["duration"] * RATE), dtype=np.float32)
    cues = track["lines"]
    for index, cue in enumerate(cues):
        room = (cues[index + 1]["at"] if index + 1 < len(cues) else track["duration"]) - cue["at"] - 0.08
        clip = by_id[cue["id"]]
        samples = speak(clip["text"], clip["voice"])
        length = len(samples) / RATE
        if length > room:
            samples = speak(clip["text"], clip["voice"], faster=length / room * 1.02)
        start = int(cue["at"] * RATE)
        samples = samples[: len(mix) - start]
        mix[start : start + len(samples)] += samples
        print(f"{cue['id']}  at {cue['at']:>5}s  {len(samples) / RATE:.2f}s of {room:.2f}s")
    write_mp3(mix, args.out / f"{track['id']}.mp3", "96k")


if __name__ == "__main__":
    main()
