"""Original V5 synthesizer, with cue points tied to the current edit."""

import math
import wave

import numpy as np


def music(duration, cuts, path):
    rate = 48000
    n = int(duration * rate)
    a = np.zeros((n, 2), np.float32)
    rng = np.random.default_rng(124)

    def add(signal, start, level, pan=0):
        pos = int(start * rate)
        if pos >= n:
            return
        signal = signal[: n - pos] * level
        a[pos : pos + len(signal), 0] += signal * math.sqrt((1 - pan) / 2)
        a[pos : pos + len(signal), 1] += signal * math.sqrt((1 + pan) / 2)

    def hz(m):
        return 440 * 2 ** ((m - 69) / 12)

    beat = 0.6
    bar = beat * 4
    chords = [[50, 57, 60, 64], [46, 53, 57, 60], [53, 60, 64, 67], [48, 55, 58, 62]]
    for b in range(math.ceil(duration / bar)):
        notes = chords[(b // 2) % 4]
        start = b * bar
        tt = np.arange(int(4.2 * rate)) / rate
        env = (1 - np.exp(-tt / 1.1)) * np.exp(-tt / 2.3)
        for j, m in enumerate(notes):
            freq = hz(m + 12)
            sig = (
                np.sin(2 * np.pi * freq * tt)
                + 0.3 * np.sin(2 * np.pi * freq * 1.002 * tt)
                + 0.13 * np.sin(2 * np.pi * freq * 2 * tt)
            ) * env
            add(sig, start, 0.027, (j - 1.5) / 2)
        for step in range(8):
            t0 = start + step * beat / 2
            tt = np.arange(int(0.7 * rate)) / rate
            m = notes[[0, 2, 1, 3, 2, 1, 3, 2][step]] + 24
            env = np.minimum(tt / 0.012, 1) * np.exp(-tt / 0.2)
            sig = (
                np.sin(2 * np.pi * hz(m) * tt) + 0.2 * np.sin(4 * np.pi * hz(m) * tt)
            ) * env
            if t0 > 7 and t0 < duration - 6:
                add(sig, t0, 0.035, math.sin(step * 1.7) * 0.65)
        for step in range(4):
            t0 = start + step * beat
            if t0 < 14 or t0 > duration - 10:
                continue
            tt = np.arange(int(0.32 * rate)) / rate
            freq = 45 + 60 * np.exp(-tt / 0.025)
            phase = 2 * np.pi * np.cumsum(freq) / rate
            add(
                np.sin(phase) * np.exp(-tt / 0.085),
                t0,
                0.10 if step in [0, 2] else 0.045,
            )
            if step in [1, 3]:
                tt = np.arange(int(0.13 * rate)) / rate
                noise = rng.standard_normal(len(tt))
                hp = noise - np.roll(noise, 1)
                add(hp * np.exp(-tt / 0.026), t0, 0.012, 0.12)
    for t0 in cuts:
        tt = np.arange(int(0.7 * rate)) / rate
        noise = rng.standard_normal(len(tt))
        smooth = np.convolve(noise, np.ones(40) / 40, mode="same")
        env = np.sin(np.pi * tt / 0.7) ** 2
        add(smooth * env, max(0, t0 - 0.6), 0.05, -0.3)
    ramp = np.ones(n, np.float32)
    ramp[: rate * 3] = np.linspace(0, 1, rate * 3)
    ramp[-rate * 5 :] = np.linspace(1, 0, rate * 5)
    a *= ramp[:, None]
    a = np.tanh(a * 1.7)
    a *= 0.86 / max(np.abs(a).max(), 0.01)
    with wave.open(str(path), "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes((a * 32767).astype("<i2").tobytes())
    return path
