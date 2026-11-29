"""Package the original Antigravity shots and the three V4 Blender inserts for the web."""

import argparse
import subprocess
from pathlib import Path

import imageio_ffmpeg

STUDIO = {
    "string-stiffness": "string",
    "michelson-doublet": "michelson",
    "oscilloscope-xy": "oscilloscope",
    "microwave-bragg": "microwave_bragg",
    "heat-engine-pv": "heat_engine",
    "electron-diffraction": "electron",
    "franckhertz": "franckhertz",
}
BLENDER = {
    "pendulum-adjustable": "pendulum",
    "newtonrings": "newton",
    "thermocouple-step": "thermo",
}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("studio", type=Path)
    parser.add_argument("frames", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    ffmpeg = [imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y"]
    for task, name in {**STUDIO, **BLENDER}.items():
        clip = args.output / (task + ".mp4")
        if task in STUDIO:
            inputs = ["-i", args.studio / f"shot_{name}.mp4", "-c:v", "copy"]
        else:
            inputs = [
                "-framerate",
                "24",
                "-start_number",
                "1",
                "-i",
                args.frames / name / "%04d.png",
                "-frames:v",
                "192",
                "-c:v",
                "libx264",
                "-crf",
                "14",
                "-pix_fmt",
                "yuv420p",
            ]
        subprocess.run([*ffmpeg, *inputs, "-an", "-movflags", "+faststart", clip], check=True)
        subprocess.run(
            [
                *ffmpeg,
                "-i",
                clip,
                "-frames:v",
                "1",
                "-c:v",
                "libwebp",
                "-quality",
                "94",
                clip.with_suffix(".webp"),
            ],
            check=True,
        )
