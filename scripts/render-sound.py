"""Render the three original Stillframe tracks with Python and macOS afconvert."""

from array import array
from math import exp, pi, sin, sqrt, tanh, tau
from pathlib import Path
from random import Random
from subprocess import run
from tempfile import TemporaryDirectory
import wave

RATE = 32_000
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "assets"


class Loop:
    def __init__(self, seconds, seed):
        self.frames = round(seconds * RATE)
        self.left = array("f", [0]) * self.frames
        self.right = array("f", [0]) * self.frames
        self.random = Random(seed)

    def note(self, key, start, length, gain, pan=0.0, voice="pad"):
        left, right = sqrt((1 - pan) / 2), sqrt((1 + pan) / 2)
        phase = self.random.uniform(0, tau)
        rate = tau * (440 * 2 ** ((key - 69) / 12)) / RATE
        start_frame = round(start * RATE)
        note_frames = round(length * RATE)
        for frame in range(note_frames):
            t = frame / RATE
            angle = rate * frame + phase
            if voice == "pad":
                envelope = sin(pi * (frame / note_frames)) ** 1.45
                shimmer = 0.12 * sin(0.84 * tau * t + phase)
                sample = (
                    0.69 * sin(angle)
                    + 0.22 * sin(angle * 1.004 + shimmer)
                    + 0.12 * sin(angle * 2.001 + shimmer)
                    + 0.04 * sin(angle * 3.002)
                ) * (0.9 + 0.1 * sin(1.34 * tau * t + phase))
            elif voice == "bell":
                envelope = (1 - exp(-115 * t)) * exp(-2.1 * t) * min(1, (length - t) * 4)
                sample = sin(angle + 0.38 * exp(-5.6 * t) * sin(angle * 2.004))
                sample += 0.16 * exp(-6.7 * t) * sin(angle * 4.014)
            else:
                envelope = (1 - exp(-15 * t)) * exp(-0.93 * t) * min(1, (length - t) * 3)
                sample = sin(angle) + 0.19 * sin(angle * 2) + 0.055 * sin(angle * 3)
            index = (start_frame + frame) % self.frames
            self.left[index] += gain * envelope * sample * left
            self.right[index] += gain * envelope * sample * right

    def air(self, gain):
        # The center of the loop is slightly brighter as the texture breathes.
        low = high = 0
        for index in range(self.frames):
            noise = self.random.uniform(-1, 1)
            high = high * 0.88 + noise * 0.12
            low = low * 0.987 + noise * 0.013
            bloom = sin(pi * index / self.frames) ** 1.2
            sample = (high - low) * bloom * gain
            self.left[index] += sample
            self.right[index] += low * bloom * gain * 1.2

    def write(self, path):
        # Opposite-channel reflections put each sound in the same small space.
        reflection = ((0.069, 0.17), (0.143, 0.12), (0.293, 0.10), (0.433, 0.055))
        left, right = self.left[:], self.right[:]
        for lag, gain in reflection:
            delay = round(lag * RATE)
            for index in range(self.frames):
                left[index] += self.right[index - delay] * gain
                right[index] += self.left[index - delay] * gain
        peak = max(max(left), -min(left), max(right), -min(right))
        scale = 0.68 / peak
        samples = array("h")
        for first, second in zip(left, right):
            samples.append(round(tanh(first * scale) * 32_767))
            samples.append(round(tanh(second * scale) * 32_767))
        with wave.open(str(path), "wb") as output:
            output.setnchannels(2)
            output.setsampwidth(2)
            output.setframerate(RATE)
            output.writeframes(samples.tobytes())


def render(filename, interval, voicings, motifs, seed):
    piece = Loop(interval * len(voicings), seed)
    pan = (-0.38, 0.22, -0.12, 0.42)
    for bar, chord in enumerate(voicings):
        start = bar * interval
        piece.note(chord[0] - 12, start, interval * 0.95, 0.097, voice="low")
        for index, key in enumerate(chord):
            piece.note(key, start - 0.92 + index * 0.13, interval + 1.7, 0.068, pan[index])
        for step, key in enumerate(motifs[bar]):
            offset = interval * (0.16 + 0.24 * step)
            gain = 0.092 / (1 + 0.18 * step)
            piece.note(key, start + offset, 1.8, gain, (-0.28, 0.49, 0.13)[step], "bell")
    piece.air(0.017)
    with TemporaryDirectory() as temp:
        source = Path(temp) / "master.wav"
        piece.write(source)
        run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "96000", str(source), str(OUTPUT / filename)], check=True)


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    render(
        "sound-01.m4a", 5,
        ((50, 57, 60, 64), (48, 57, 60, 65), (45, 55, 59, 64), (46, 53, 57, 62)),
        ((76, 72, 69), (72, 77), (71, 76, 79), (77, 74, 69)), 51,
    )
    render(
        "sound-02.m4a", 6,
        ((48, 55, 62, 63), (51, 58, 62, 67), (44, 55, 60, 63), (43, 57, 60, 65)),
        ((70, 74), (67, 77, 74), (72, 75), (77, 72)), 208,
    )
    render(
        "sound-03.m4a", 4.5,
        ((54, 61, 65, 70), (49, 56, 63, 66), (44, 59, 63, 70), (51, 58, 61, 65)),
        ((78, 73, 77), (75, 78, 80), (82, 75, 71), (77, 73)), 362,
    )
