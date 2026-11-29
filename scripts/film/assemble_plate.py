"""Assemble V5's wide Hero shot and synchronized Control / Response cameras at their native 24 fps."""

import argparse
import subprocess
from pathlib import Path

import imageio_ffmpeg

parser = argparse.ArgumentParser()
parser.add_argument("frames", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
inputs = []
for cam, start, count in [("Hero", 1, 144), ("Control", 145, 720), ("Response", 145, 720)]:
    folder = args.frames / "michelson" / cam
    if not all((folder / f"{n:04d}.png").is_file() for n in range(start, start + count)):
        raise ValueError(f"Incomplete {cam} shot")
    inputs.extend(["-framerate", "24", "-start_number", str(start), "-i", folder / "%04d.png"])
args.output.parent.mkdir(exist_ok=True, parents=True)
subprocess.run(
    [
        imageio_ffmpeg.get_ffmpeg_exe(),
        "-loglevel",
        "error",
        "-y",
        *inputs,
        "-filter_complex",
        "[1:v][2:v]hstack=inputs=2,drawbox=x=955:y=0:w=10:h=ih:color=0x050804:t=fill[pair];[0:v][pair]concat=n=2:v=1:a=0[v]",
        "-map",
        "[v]",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "14",
        "-preset",
        "fast",
        "-movflags",
        "+faststart",
        args.output,
    ],
    check=True,
)
