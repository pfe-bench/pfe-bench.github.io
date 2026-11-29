"""Assemble the V5 edit with the current paper data and the two-line Michelson shot."""

import argparse
import json
import subprocess
from collections import OrderedDict
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import original_edit as edit
from PIL import Image, ImageDraw, ImageFilter
from score import music

FF = imageio_ffmpeg.get_ffmpeg_exe()
SIZE = (1920, 1080)
FPS = 30
CUTS = OrderedDict(
    [
        ("intro", 9),
        ("taxonomy", 8),
        ("stats", 6),
        ("leaderboard", 10),
        ("bridge", 4),
        ("michelson", 36),
        ("oil", 46),
        ("franck", 36),
        ("infra", 18),
        ("outro", 8),
    ]
)
# The third column of each original V4 group can also use an insert from the V5 edit.
DOMAINS = {
    "Mechanics": ["pendulum-adjustable", "airtrack", "string-stiffness"],
    "Optics": ["michelson-doublet", "polarization", "newtonrings"],
    "Electromagnetism": ["scope", "oscilloscope-xy", "microwave-bragg"],
    "Thermodynamics": ["heat-engine-pv", "phase", "thermocouple-step"],
    "Modern Physics": ["oil", "franckhertz", "electron-diffraction"],
}
NAMES = {
    "pendulum-adjustable": "Pendulum dynamics",
    "airtrack": "Air-track motion",
    "string-stiffness": "Standing waves",
    "michelson-doublet": "Michelson interferometer",
    "polarization": "Polarization / Malus’ law",
    "newtonrings": "Newton’s rings",
    "scope": "Dual-trace measurement",
    "oscilloscope-xy": "Lissajous figures",
    "microwave-bragg": "Microwave Bragg diffraction",
    "heat-engine-pv": "Heat-engine p–V cycle",
    "phase": "Phase-change calorimetry",
    "thermocouple-step": "Thermocouple response",
    "oil": "Millikan oil drop",
    "franckhertz": "Franck–Hertz",
    "electron-diffraction": "Electron diffraction",
}
LOGOS = {
    "GPT": "openai",
    "Claude": "claude",
    "DeepSeek": "deepseek",
    "GLM": "zhipu",
    "Kimi": "kimi",
}
# Figure 2 in the main paper, also displayed in the website's benchmark scale section.
INVENTORY = {"objects": 1056, "instruments": 38, "apparatus": 78}


def encode(frames, path):
    cmd = [
        FF,
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        "1920x1080",
        "-r",
        "30",
        "-i",
        "pipe:0",
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "17",
        "-threads",
        "4",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        path,
    ]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
        try:
            for frame in frames:
                proc.stdin.write(frame.convert("RGB").tobytes())
        finally:
            proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f"Encoding failed: {path}")


def tile_frames(name, args):
    clip = args.studio / (name + ".mp4")
    if not clip.exists():
        clip = args.archive / "outputs/physics-first-exam-showcase-v4/demos" / (name + ".mp4")
    filters = ["fps=24"]
    duration = 8
    if name == "oil":
        clip = args.archive / "outputs/physics-first-exam-showcase-v5/oil-full.mp4"
        # The V5 full-width establishing shot ends before the atomizer close-up.
        filters.append("crop=1440:810:240:116")
        duration = 4
    filters.append("scale=352:198:flags=lanczos")
    raw = subprocess.check_output(
        [
            FF,
            "-loglevel",
            "error",
            "-threads",
            "1",
            "-i",
            clip,
            "-t",
            str(duration),
            "-an",
            "-vf",
            ",".join(filters),
            "-threads",
            "1",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "pipe:1",
        ]
    )
    frames = np.frombuffer(raw, np.uint8).reshape(-1, 198, 352, 3)
    return frames[np.linspace(0, len(frames) - 1, 8 * 24).round().astype(int)]


def drawing_frames(name):
    duration = CUTS[name]
    draw = getattr(edit, name)
    for i in range(duration * FPS):
        t = i / FPS
        frame = draw(t, duration)
        if name in {"taxonomy", "stats", "leaderboard"} and t > duration - 0.35:
            u = (t - duration + 0.35) / 0.35
            frame = Image.blend(
                frame.filter(ImageFilter.GaussianBlur(6 * u)), Image.new("RGB", SIZE, edit.BG), u
            )
        yield frame


def doublet_frames(plate, scan):
    # V5 feature(), progress_header(), and result_panel(), using the new measured quantity.
    ff = [
        FF,
        "-loglevel",
        "error",
        "-threads",
        "2",
        "-i",
        plate,
        "-vf",
        "fps=30",
        "-f",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "pipe:1",
    ]
    minima = scan["minima"]
    delta = minima[1] - minima[0]
    separation = scan["centerNm"] ** 2 / (2000 * delta)
    captions = [
        (0, "Michelson interferometer"),
        (4, "Check each arm, then recombine the beams."),
        (8, "Adjust both tilt screws. Bring the rings to the centre."),
        (18, "Translate the mirror. Mark two successive losses of fringe contrast."),
        (30, "Use the spacing of the contrast minima to resolve the two spectral lines."),
    ]
    with subprocess.Popen(ff, stdout=subprocess.PIPE) as decoder:
        for i in range(36 * FPS):
            t = i / FPS
            data = decoder.stdout.read(SIZE[0] * SIZE[1] * 3)
            if len(data) != SIZE[0] * SIZE[1] * 3:
                raise RuntimeError("Incomplete Michelson plate")
            frame = Image.frombytes("RGB", SIZE, data)
            if t >= 6:
                edit.pill(frame, (48, 147), "ADJUSTMENT", 17)
                edit.pill(frame, (1004, 147), "INTERFERENCE FIELD", 17)
            if 18 <= t < 30:
                row = scan["frames"][min(int(t * 24), 863)]
                x = max(0, (row["position"] - scan["start"]) * 1000)
                count = sum(x >= v - 0.0001 for v in minima)
                edit.pill(
                    frame, (55, 216), f"MINIMA  {count:02}   ·   Δx  {x:.1f} µm", 23, edit.ACCENT
                )
            if t >= 30:
                layer = Image.new("RGBA", SIZE)
                g = ImageDraw.Draw(layer)
                g.rounded_rectangle(
                    (982, 158, 1865, 901), 20, fill=(8, 19, 23, 247), outline=(66, 90, 89), width=2
                )
                x = 1025
                edit.txt(
                    layer,
                    (x, 205),
                    "FROM VISIBILITY TO LINE SPACING",
                    25,
                    edit.TEAL,
                    650,
                    mono=True,
                )
                edit.txt(layer, (x, 288), "Δλ ≈ λ₀² / (2Δx)", 59, edit.WHITE, 750)
                edit.txt(
                    layer,
                    (x, 405),
                    f"Minima at {minima[0]:.1f} and {minima[1]:.1f} µm",
                    32,
                    edit.WHITE,
                    600,
                )
                edit.txt(
                    layer,
                    (x, 474),
                    f"Δx = {delta:.1f} µm     λ₀ = {scan['centerNm']} nm",
                    32,
                    edit.WHITE,
                    600,
                )
                edit.txt(layer, (x, 586), f"{separation:.2f} nm", 95, edit.ACCENT, 800)
                edit.txt(
                    layer, (x, 760), "Wavelength separation in this studio run", 27, edit.MUTED, 500
                )
                frame = Image.alpha_composite(
                    frame.convert("RGBA"), edit.fade_in(layer, t, 30, 0.6, 18)
                ).convert("RGB")
            draw = ImageDraw.Draw(frame, "RGBA")
            draw.rectangle((0, 0, 1920, 115), fill=(5, 10, 12, 224))
            edit.txt(frame, (52, 32), "Michelson interferometer", 35, edit.WHITE, 700)
            if 6 <= t < 30:
                edit.txt(
                    frame,
                    (1850, 48),
                    "SYNCHRONIZED VIEWS",
                    17,
                    edit.MUTED,
                    550,
                    anchor="rm",
                    mono=True,
                )
            edit.bottom_label(frame, next(text for start, text in reversed(captions) if t >= start))
            yield frame
        if decoder.wait():
            raise RuntimeError("Michelson decoding failed")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--archive",
        type=Path,
        required=True,
        help="Parent of the original work and outputs folders",
    )
    parser.add_argument("--studio", type=Path, required=True)
    parser.add_argument("--catalog", type=Path, required=True)
    parser.add_argument("--work", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument(
        "--only",
        nargs="+",
        choices=["intro", "taxonomy", "stats", "leaderboard", "michelson", "outro", "finish"],
    )
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True)
    v5 = args.archive / "outputs/physics-first-exam-showcase-v5"
    selected = args.only or [
        "intro",
        "taxonomy",
        "stats",
        "leaderboard",
        "michelson",
        "outro",
        "finish",
    ]
    catalog = json.loads(args.catalog.read_text())
    if any(k != "finish" for k in selected):
        pairs = [dict(row, logo=LOGOS[row["model"].split("-")[0]]) for row in catalog["pairs"]]
        tiles = (
            {key: tile_frames(key, args) for key in NAMES}
            if set(selected) & {"intro", "taxonomy", "outro"}
            else {}
        )
        domains = [(name, catalog["disciplines"][name], keys) for name, keys in DOMAINS.items()]
        edit.configure(
            v5 / "assets",
            domains,
            NAMES,
            tiles,
            pairs,
            dict(INVENTORY, experiments=len(catalog["labs"])),
        )
    paths = {k: args.work / (k + ".mp4") for k in CUTS}
    paths.update(
        oil=v5 / "oil-full.mp4",
        franck=v5 / "franck-full.mp4",
        bridge=args.archive / "work/pfe-showcase-v5/segments/10-bridge.mp4",
        infra=args.archive / "work/pfe-showcase-v5/segments/14-infra.mp4",
    )
    for name in selected:
        print(name, flush=True)
        if name == "finish":
            total = sum(CUTS.values())
            cues = np.cumsum(list(CUTS.values()))[:-1].tolist()
            music(total, cues, args.work / "score.wav")
            if any(not p.is_file() for p in paths.values()):
                raise RuntimeError("Missing chapter")
            chapters = args.work / "chapters.txt"

            def quote(path):
                return "'" + str(path.resolve()).replace("'", "'\\''") + "'"

            chapters.write_text("".join("file " + quote(paths[k]) + "\n" for k in CUTS))
            args.output.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run(
                [
                    FF,
                    "-loglevel",
                    "error",
                    "-y",
                    "-f",
                    "concat",
                    "-safe",
                    "0",
                    "-i",
                    chapters,
                    "-i",
                    args.work / "score.wav",
                    "-c:v",
                    "copy",
                    "-af",
                    "loudnorm=I=-18:TP=-1.5:LRA=9",
                    "-ar",
                    "48000",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "192k",
                    "-t",
                    str(total),
                    "-movflags",
                    "+faststart",
                    args.output,
                ],
                check=True,
            )
            # The title is fully visible over the experiment mosaic at 0.8 seconds.
            subprocess.run(
                [
                    FF,
                    "-loglevel", "error",
                    "-y",
                    "-ss", "0.8",
                    "-i", args.output,
                    "-frames:v", "1",
                    "-c:v", "libwebp",
                    "-quality", "94",
                    args.output.with_suffix(".webp"),
                ],
                check=True,
            )
        elif name == "michelson":
            scan = json.loads((args.work / "scan.json").read_text())
            encode(doublet_frames(args.work / "michelson-plate.mp4", scan), paths[name])
        else:
            encode(drawing_frames(name), paths[name])


if __name__ == "__main__":
    main()
