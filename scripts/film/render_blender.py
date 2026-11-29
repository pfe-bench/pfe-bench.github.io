"""Render the original studio cameras for the gallery inserts and the Michelson chapter."""

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector

parser = argparse.ArgumentParser()
parser.add_argument("archive", type=Path)
parser.add_argument("frames", type=Path)
parser.add_argument("--shots", nargs="+", default=["pendulum", "newton", "thermo"])
parser.add_argument(
    "--doublet", type=Path, help="Use the V5 paired cameras with the updated Michelson scan"
)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
for shot in args.shots:
    bpy.ops.wm.open_mainfile(filepath=str(args.archive.resolve() / "scenes" / f"{shot}.blend"))
    scene = bpy.context.scene
    scene.camera = bpy.data.objects["Hero"]
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 12
    scene.eevee.taa_render_samples = 16
    if shot == "michelson":
        data = args.doublet.resolve()
        for image in bpy.data.images:
            if image.source == "SEQUENCE":
                image.filepath = str(data / Path(image.filepath).parent.name / "0000.png")
        rows = json.loads((data / "scan.json").read_text())["frames"]
        # The same lead screw, housing offsets, and camera positions as V5 build_scenes.py.
        fine = bpy.data.objects["Micrometer fine adjust"]
        mirrors = [
            (bpy.data.objects["moving mirror housing"], 0.14),
            (bpy.data.objects["moving mirror"], 0.13),
        ]
        fine.animation_data_clear()
        for mirror, _ in mirrors:
            mirror.animation_data_clear()
        for f, row in enumerate(rows, 1):
            angle = (row["drive"] - rows[0]["drive"]) / 0.01 * math.tau
            fine.rotation_quaternion = Vector((1, 0, 0)).to_track_quat("Z", "Y") @ Quaternion(
                (0, 0, 1), angle
            )
            fine.keyframe_insert("rotation_quaternion", frame=f)
            for mirror, offset in mirrors:
                mirror.location.x = offset + (row["q"] + row["coarse"]) * 0.001
                mirror.keyframe_insert("location", frame=f)
    for frame in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(frame)
        cameras = ["Control", "Response"] if shot == "michelson" and frame > 144 else ["Hero"]
        for camera in cameras:
            folder = args.frames.resolve() / shot
            if shot == "michelson":
                folder /= camera
            folder.mkdir(parents=True, exist_ok=True)
            scene.camera = bpy.data.objects[camera]
            scene.render.resolution_x = 1920 if camera == "Hero" else 960
            scene.render.filepath = str(folder / f"{frame:04d}.png")
            bpy.ops.render.render(write_still=True)
