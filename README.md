# Physics First Exam

Physics First Exam (PFE) asks whether frontier agents can complete foundational physics experiments. Its 110 interactive undergraduate laboratories cover mechanics (28), optics (26), electromagnetism (26), thermodynamics (15), and modern physics (15).

[Project website](https://pfe-bench.github.io/) · [Benchmark framework and dataset source](https://github.com/conctsai/pfe-bench) · [Overview film](public/videos/overview-demo.mp4)

## Explore the website

- The overview film plays inline with the sound muted when it comes into view. Use the player controls to turn on the soundtrack or watch in full screen.
- Watch ten single-take apparatus demonstrations paired with live physical-law diagrams. Each slider changes the diagram and readout under the displayed conditions.
- Compare nine model–harness pairs overall or by discipline. The pass rates, resource-use table, and failure-attribution figure follow the main manuscript.
- Follow the evaluation protocol, explore the 3D experiment map, or search all 110 laboratories and open the corresponding source.

The catalog and paper results are in `src/data/benchmark.json`. The catalog thumbnails show each benchmark's initial configuration. The gallery and overview use scripted studio photography. The two figures in `public/media/figures` come from the manuscript’s main text.

## Run locally

Use Node.js 20 or later. Run `npm ci` and `npm run dev` to start Vite, or `npm run build` to create the static site in `dist`.

## Film sources

The 3 min 1 s overview uses the original V5 edit. The title mosaic, five-discipline grid, animated coverage figures and leaderboard use the original drawing routines in `scripts/film/original_edit.py`. The oil-drop and Franck–Hertz chapters, the transition into the three experiments, and the action/observation sequence use the original finished shots. The Michelson chapter uses V5's optics bench and its three original cameras with a two-line source. Its contrast minima and final line-spacing estimate come from the displayed scan. The stereo score uses the original synthesizer with cues at the chapter boundaries.

Seven gallery clips come from the original Antigravity `render_studio_clips.py` and `pfe-studio-ws/studio_runner.html` production. Three inserts use the original animated Blender scenes for the pendulum, Newton’s rings, and the thermocouple step response. Each gallery poster is the first frame of its own clip.

### Rebuild from the production archive

The encoded website plays from this checkout. Re-rendering uses the original production archive containing the `outputs/physics-first-exam-showcase-v4`, `outputs/physics-first-exam-showcase-v5`, and `work/pfe-showcase-v5` directories. Set `ARCHIVE` to their common parent, `STUDIO` to the Antigravity production’s `work/studio_clips_v3` directory, and `MICHELSON` to the benchmark's assembled `experiments/michelson` module directory containing the doublet-capable `world.js` and `physics.js`. The original export keeps these under `Physical_Exp/平台文件/experiments/michelson`. Run from the website root with Node.js, Blender 5.2, Python 3.10+, Pillow, NumPy and imageio-ffmpeg.

```sh
V5="$ARCHIVE/outputs/physics-first-exam-showcase-v5"
node scripts/film/doublet.mjs "$MICHELSON" film-work/doublet
python scripts/film/doublet_textures.py film-work/doublet "$V5/assets"
blender -b -P scripts/film/render_blender.py -- "$V5/editable" film-work/frames
blender -b -P scripts/film/render_blender.py -- "$V5/editable" film-work/frames \
  --shots michelson --doublet film-work/doublet
python scripts/film/prepare_clips.py "$STUDIO" film-work/frames public/media/studio
python scripts/film/assemble_plate.py film-work/frames film-work/edit/michelson-plate.mp4
cp film-work/doublet/scan.json film-work/edit/scan.json
python scripts/film/build_overview.py --archive "$ARCHIVE" --catalog src/data/benchmark.json \
  --studio public/media/studio --work film-work/edit --output public/videos/overview-demo.mp4
```

The final command also saves the title mosaic from the finished film as `public/videos/overview-demo.webp` for the homepage.
