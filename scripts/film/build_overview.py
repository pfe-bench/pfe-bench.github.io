"""Render the project film from the public site catalog and reference replay frames.

The editing scheme, type-on mosaic, staggered leaderboard, apparatus/reading
views and synthesized score come from the original Antigravity V5 film.
"""

import argparse
import json
import os
import subprocess
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps
from score import music

W, H, FPS = 1920, 1080, 30
BG, PANEL, LINE = (8, 13, 15), (17, 28, 30), (48, 65, 66)
WHITE, MUTED, TEAL, GOLD = (
    (246, 249, 245),
    (171, 185, 184),
    (139, 220, 190),
    (235, 179, 115),
)
DISC_COLORS = [
    (245, 184, 65),
    (64, 190, 239),
    (64, 205, 155),
    (245, 133, 147),
    (173, 151, 248),
]
DISC_SHOTS = [
    ("cart-collision-video-tracking", "Cart collision"),
    ("michelson-doublet", "Michelson interferometer"),
    ("oscilloscope-xy", "Oscilloscope in X–Y mode"),
    ("heat-engine-pv", "Stirling cycle"),
    ("electron-diffraction", "Electron diffraction"),
]
FEATURES = [
    (
        "michelson-doublet",
        "Michelson interferometry",
        "Resolve the separation of two spectral lines.",
        "Fringe visibility changes as the mirror moves.",
        "Doublet separation",
        "delta",
        "nm",
    ),
    (
        "oildrop",
        "Millikan oil drop",
        "Measure the elementary charge in the simulated environment.",
        "Observe droplet motion under gravity and an electric field.",
        "Elementary charge",
        "e",
        "C",
    ),
    (
        "franckhertz",
        "Franck–Hertz experiment",
        "Measure the first excitation energy of the gas.",
        "Scan the accelerating voltage and read the collector current.",
        "First excitation energy",
        "E",
        "eV",
    ),
]
TIMELINE = (
    [("intro", 8), ("disciplines", 8), ("scale", 7), ("leaderboard", 12)]
    + [("discipline-" + str(i), 5) for i in range(5)]
    + [("feature-" + str(i), 25) for i in range(3)]
    + [("protocol", 12), ("outro", 6)]
)
FF = imageio_ffmpeg.get_ffmpeg_exe()


def ease(x):
    return 1 - (1 - max(0, min(1, x))) ** 3


@lru_cache(maxsize=100)
def font(size, bold=False, mono=False):
    family = "DejaVuSansMono" if mono else "DejaVuSans"
    name = family + ("-Bold" if bold else "") + ".ttf"
    return ImageFont.truetype(
        str(
            Path(os.environ.get("PFE_FILM_FONTS", "/usr/share/fonts/truetype/dejavu"))
            / name
        ),
        size,
    )


def txt(im, xy, value, size, color=WHITE, bold=False, anchor="la", mono=False):
    ImageDraw.Draw(im).text(
        xy, str(value), font=font(size, bold, mono), fill=color, anchor=anchor
    )


def fitted(im, xy, value, max_w, size, color=WHITE, bold=True):
    while font(size, bold).getlength(value) > max_w and size > 14:
        size -= 1
    txt(im, xy, value, size, color, bold)


def wrap(im, xy, value, width, size, color=WHITE, bold=False, line_gap=14):
    x, y = xy
    line = ""
    for word in value.split():
        candidate = (line + " " + word).strip()
        if line and font(size, bold).getlength(candidate) > width:
            txt(im, (x, y), line, size, color, bold)
            y += size + line_gap
            line = word
        else:
            line = candidate
    txt(im, (x, y), line, size, color, bold)


def rail(im, key, title):
    txt(im, (95, 62), "PHYSICS FIRST EXAM", 22, TEAL, True, mono=True)
    txt(im, (1825, 62), key, 22, MUTED, anchor="ra", mono=True)
    txt(im, (92, 142), title, 74, WHITE, True)


@lru_cache(maxsize=150)
def still(path, size):
    with Image.open(path) as src:
        return ImageOps.fit(src.convert("RGB"), size, Image.Resampling.LANCZOS)


def draw_mosaic(data, media):
    canvas = Image.new("RGB", (W + 204, H + 120), BG)
    groups = [
        [lab for lab in data["labs"] if lab["discipline"] == d]
        for d in data["disciplines"]
    ]
    labs = [
        group[i]
        for i in range(max(map(len, groups)))
        for group in groups
        if i < len(group)
    ]
    for i in range(121):
        lab = labs[i % len(labs)]
        x = (i % 11) * 196
        y = (i // 11) * 112
        canvas.paste(
            still(str(media / "labs" / (lab["id"] + ".webp")), (192, 108)), (x, y)
        )
    return Image.blend(canvas, Image.new("RGB", canvas.size, BG), 0.74)


def opening(data, media, closing=False):
    wall = draw_mosaic(data, media)

    def frame(t):
        x = int(34 + 3 * t)
        y = int(20 + 2 * t)
        im = wall.crop((x, y, x + W, y + H))
        txt(im, (960, 365), "Physics First Exam", 125, WHITE, True, "mm")
        if closing:
            txt(im, (960, 514), "Explore all 110 laboratories", 54, WHITE, True, "mm")
            txt(im, (960, 654), "pfe-bench.github.io", 47, TEAL, False, "mm", True)
            txt(
                im,
                (960, 734),
                "github.com/conctsai/pfe-bench",
                30,
                WHITE,
                False,
                "mm",
                True,
            )
        else:
            draw = ImageDraw.Draw(im)
            draw.rounded_rectangle(
                (174, 501, 1746, 763), 21, fill=(12, 20, 22), outline=LINE, width=2
            )
            txt(im, (220, 540), "RESEARCH QUESTION", 21, TEAL, True, mono=True)
            question = "Can Frontier Agents Complete Foundational Physics Experiments?"
            value = question[: int(max(0, t - 0.6) * 15)]
            wrap(
                im,
                (220, 610),
                value + ("▌" if t < 5.1 and int(t * 2) % 2 == 0 else ""),
                1460,
                52,
                WHITE,
                True,
            )
        return im

    return frame


def distribution(data, media):
    im = Image.new("RGB", (W, H), BG)
    rail(im, "BENCHMARK", "Five physics disciplines")
    for i, (disc, n) in enumerate(data["disciplines"].items()):
        x = 93 + i * 350
        task, _ = DISC_SHOTS[i]
        im.paste(still(str(media / "labs" / (task + ".webp")), (328, 185)), (x, 455))
        ImageDraw.Draw(im).rectangle((x, 638, x + 328, 647), fill=DISC_COLORS[i])
        fitted(im, (x, 690), disc, 324, 34)
        txt(im, (x, 770), str(n), 76, DISC_COLORS[i], True)
        txt(im, (x, 885), "experiments", 24, MUTED)
    return lambda t: im


def scale(data, media):
    im = Image.new("RGB", (W, H), BG)
    rail(im, "BENCHMARK", "What is in the laboratory?")
    for i, (n, label, k) in enumerate(
        [
            ("38", "Instrument classes", "micrometer"),
            ("78", "Specialized apparatus classes", "michelson-doublet"),
            ("1,056", "Interactive scene objects", "heat-engine-pv"),
        ]
    ):
        x = 95 + i * 589
        im.paste(still(str(media / "labs" / (k + ".webp")), (552, 310)), (x, 306))
        txt(im, (x, 670), n, 92, TEAL, True)
        fitted(im, (x, 806), label, 550, 32, MUTED)
    return lambda t: im


def leaderboard(data):
    # V5's staggered percentage ticks and harness-colored bars use the manuscript rows.
    base = Image.new("RGB", (W, H), BG)
    rail(base, "MAIN RESULTS", "Frontier model performance")
    txt(base, (100, 253), "MODEL  /  HARNESS", 23, MUTED, True, mono=True)
    txt(base, (1818, 253), "PASS RATE · 110 EXPERIMENTS", 23, MUTED, True, "ra", True)
    for i, p in enumerate(data["pairs"]):
        y = 325 + i * 76
        d = ImageDraw.Draw(base)
        col = TEAL if p["harness"] == "Codex" else GOLD
        txt(base, (102, y + 2), f"{i + 1:02}", 23, MUTED, False, mono=True)
        fitted(base, (183, y - 3), p["model"], 440, 33)
        d.rounded_rectangle((666, y - 5, 860, y + 43), 21, fill=PANEL)
        txt(base, (763, y + 18), p["harness"], 23, col, True, "mm")
        d.rounded_rectangle((933, y + 5, 1635, y + 29), 9, fill=(32, 48, 48))
        d.line((97, y + 56, 1818, y + 56), fill=(28, 42, 42))

    def frame(t):
        im = base.copy()
        draw = ImageDraw.Draw(im)
        for i, p in enumerate(data["pairs"]):
            y = 325 + i * 76
            v = p["overall"] * ease((t - 0.35 - i * 0.12) / 1.65)
            col = TEAL if p["harness"] == "Codex" else GOLD
            end = 933 + 702 * v / 100
            if end > 934:
                draw.rounded_rectangle((933, y + 5, end, y + 29), 9, fill=col)
            txt(im, (1810, y + 15), f"{v:.1f}%", 34, WHITE, True, "rm")
        return im

    return frame


def decode_clip(path, folder):
    folder.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            FF,
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(path),
            "-vf",
            "fps=8,scale=960:540",
            "-threads",
            "1",
            str(folder / "%04d.jpg"),
        ],
        check=True,
    )
    return sorted(folder.glob("*.jpg"))


def task_shot(data, media, work, index):
    task, label = DISC_SHOTS[index]
    lab = next(l for l in data["labs"] if l["id"] == task)
    files = decode_clip(media / "clips" / (task + ".mp4"), work / ("clip-" + task))
    base = Image.new("RGB", (W, H), BG)
    txt(
        base,
        (92, 70),
        lab["discipline"].upper(),
        24,
        DISC_COLORS[index],
        True,
        mono=True,
    )
    txt(base, (92, 145), label, 68, WHITE, True)
    wrap(base, (1257, 382), lab["goal"], 550, 40, WHITE, True)
    txt(base, (1258, 300), "MEASUREMENT GOAL", 21, DISC_COLORS[index], True, mono=True)
    txt(base, (95, 958), "SIMULATOR  /  REFERENCE ACTIONS", 23, MUTED, mono=True)

    def frame(t):
        im = base.copy()
        image = still(
            str(files[min(len(files) - 1, int(t / 5 * len(files)))]), (1096, 617)
        )
        im.paste(image, (95, 288))
        return im

    return frame


def feature(data, full, index):
    task, title, goal, detail, result, field, unit = FEATURES[index]
    root = full / task
    files = sorted(root.glob("*.jpg"))
    actions = json.loads((root / "actions.json").read_text())
    submit = json.loads((root / "submission.json").read_text())
    assert submit == actions[-1] and files
    base = Image.new("RGB", (W, H), BG)
    rail(base, "REFERENCE REPLAY", title)
    txt(base, (1328, 314), "MEASUREMENT GOAL", 22, TEAL, True, mono=True)
    wrap(base, (1326, 368), goal, 500, 37, WHITE, True)
    wrap(base, (1328, 611), detail, 488, 29, MUTED)

    def frame(t):
        im = base.copy()
        draw = ImageDraw.Draw(im)
        u = max(0, min(1, (t - 2) / 19))
        f = files[round(u * (len(files) - 1))]
        step = int(f.stem)
        im.paste(still(str(f), (1190, 669)), (92, 275))
        draw.rectangle((92, 944, 1282, 953), fill=LINE)
        if u > 0:
            draw.rectangle((92, 944, 92 + 1190 * u, 953), fill=TEAL)
        txt(
            im,
            (94, 978),
            "INITIAL VIEW"
            if step == 0
            else f"REFERENCE ACTION {step} / {len(actions) - 1}    {actions[step - 1]['action'].upper()}",
            22,
            MUTED,
            mono=True,
        )
        if t >= 21:
            draw.rounded_rectangle(
                (1300, 572, 1840, 913), 20, fill=PANEL, outline=LINE, width=2
            )
            txt(im, (1330, 618), "REFERENCE SUBMISSION", 20, TEAL, True, mono=True)
            txt(im, (1330, 685), result, 30, WHITE, True)
            val = (
                f"{submit[field]:.5g}"
                if field != "e"
                else f"{submit[field] * 1e19:.3f} × 10⁻¹⁹"
            )
            fitted(im, (1330, 766), f"{val} {unit}", 474, 49, GOLD)
        return im

    return frame


def protocol(media):
    im = Image.new("RGB", (W, H), BG)
    rail(im, "EVALUATION", "From action to observation")
    for i, (heading, body, task) in enumerate(
        [
            ("Observe", "Read the RGB camera frame and step status.", "micrometer"),
            (
                "Act",
                "Use generic tools to adjust the apparatus and collect readings.",
                "oscilloscope-xy",
            ),
            (
                "Submit",
                "All requested quantities must fall within their task-specific tolerances.",
                "electron-diffraction",
            ),
        ]
    ):
        x = 93 + i * 590
        im.paste(still(str(media / "labs" / (task + ".webp")), (549, 308)), (x, 316))
        txt(im, (x, 681), heading, 53, TEAL, True)
        wrap(im, (x, 780), body, 520, 30, WHITE)
    txt(
        im,
        (95, 985),
        "ONE ATTEMPT PER TASK    /    500 CUMULATIVE TOOL CALLS",
        23,
        MUTED,
        mono=True,
    )
    return lambda t: im


def render(job):
    key, duration, catalog, media, full, work = job
    data = json.loads(catalog.read_text())
    dest = work / (key + ".mp4")
    if key == "intro" or key == "outro":
        frame = opening(data, media, key == "outro")
    elif key == "disciplines":
        frame = distribution(data, media)
    elif key == "scale":
        frame = scale(data, media)
    elif key == "leaderboard":
        frame = leaderboard(data)
    elif key == "protocol":
        frame = protocol(media)
    elif key.startswith("discipline-"):
        frame = task_shot(data, media, work, int(key.split("-")[1]))
    else:
        frame = feature(data, full, int(key.split("-")[1]))
    # Photo plates hold between camera changes. The leaderboard and mosaic animate at full rate.
    hz = (
        30
        if key in {"leaderboard", "intro", "outro"}
        else 12
        if key.startswith(("discipline-", "feature-"))
        else 4
    )
    cmd = [
        FF,
        "-v",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "1920x1080",
        "-r",
        str(hz),
        "-i",
        "pipe:0",
        "-vf",
        f"fps={FPS},fade=t=in:st=0:d=0.24,fade=t=out:st={duration - 0.3}:d=0.3",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "19",
        "-threads",
        "3",
        "-pix_fmt",
        "yuv420p",
        str(dest),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for i in range(duration * hz):
            proc.stdin.write(frame(i / hz).tobytes())
    finally:
        proc.stdin.close()
    if proc.wait():
        raise RuntimeError(key)
    print("Rendered", key, flush=True)


def main():
    args = argparse.ArgumentParser()
    for name in ["catalog", "media", "replays", "work", "output"]:
        args.add_argument("--" + name, type=Path, required=True)
    args.add_argument("--jobs", type=int, default=3)
    args.add_argument("--part", choices=["all", "cards", "replays"], default="all")
    a = args.parse_args()
    a.work.mkdir(parents=True, exist_ok=True)
    queue = [
        (key, d, a.catalog, a.media, a.replays, a.work)
        for key, d in TIMELINE
        if a.part == "all" or key.startswith("feature-") == (a.part == "replays")
    ]
    with ProcessPoolExecutor(max_workers=a.jobs) as pool:
        list(pool.map(render, queue))
    if a.part == "cards":
        return
    cuts = []
    duration = 0
    for key, d in TIMELINE:
        if not (a.work / (key + ".mp4")).is_file():
            raise FileNotFoundError(key)
        duration += d
        cuts.append(duration)
    wav = music(duration, cuts[:-1], a.work / "score.wav")
    concat = a.work / "segments.txt"
    concat.write_text("".join(f"file '{key}.mp4'\n" for key, d in TIMELINE))
    a.output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            FF,
            "-v",
            "error",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat),
            "-i",
            str(wav),
            "-c:v",
            "copy",
            "-af",
            "loudnorm=I=-18:TP=-1.5:LRA=9",
            "-c:a",
            "aac",
            "-ar",
            "48000",
            "-b:a",
            "160k",
            "-t",
            str(duration),
            "-movflags",
            "+faststart",
            str(a.output),
        ],
        check=True,
    )
    print("Master complete", duration, "seconds", flush=True)


if __name__ == "__main__":
    main()
