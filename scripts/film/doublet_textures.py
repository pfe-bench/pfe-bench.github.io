"""V5 textures.py, using the doublet field and detector readings for the studio screens."""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

work, assets = map(Path, sys.argv[1:])
rows = json.loads((work / "scan.json").read_text())["frames"]
font_path = next((assets / "inter").glob("*.ttf"))
fonts = {size: ImageFont.truetype(str(font_path), size) for size in [26, 100, 30]}
for folder in ["michelson", "mic_meter"]:
    (work / folder).mkdir(exist_ok=True)
for i, row in enumerate(rows):
    name = f"{i:04d}"
    with Image.open(work / "fields" / f"{name}.pgm") as source:
        field = np.asarray(source.resize((768, 768), Image.Resampling.LANCZOS)) / 255
    rgb = np.stack([field * 245 + 3, field * 86 + 3, field * 30 + 3], axis=2)
    Image.fromarray(rgb.astype("uint8")).save(work / "michelson" / f"{name}.png", compress_level=2)
    meter = Image.new("RGB", (768, 320), "#102321")
    draw = ImageDraw.Draw(meter)
    for pos, text, size in [
        ((36, 27), "PHOTODETECTOR", 26),
        ((38, 95), f"{row['power']:7.4f}", 100),
        ((569, 238), "µW/mm²", 30),
    ]:
        draw.text(pos, text, font=fonts[size], fill="#c7e7df")
    meter.save(work / "mic_meter" / f"{name}.png", compress_level=2)
