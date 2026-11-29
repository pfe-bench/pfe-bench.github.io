# Physics First Exam

Physics First Exam (PFE) asks whether frontier agents can complete foundational physics experiments. Its 110 interactive undergraduate laboratories cover mechanics (28), optics (26), electromagnetism (26), thermodynamics (15), and modern physics (15).

[Project website](https://pfe-bench.github.io/) · [Benchmark framework and dataset source](https://github.com/conctsai/pfe-bench) · [Overview film](https://pfe-bench.github.io/videos/overview-demo.mp4)

## Explore the website

- Pair a reference demonstration with a live physical-law diagram in each of ten featured experiments. The slider changes the diagram and readout for the stated example conditions.
- Compare nine model–harness pairs overall or by discipline. The pass rates, resource-use table, and failure-attribution figure follow the main manuscript.
- Follow the evaluation protocol, explore the 3D experiment map, or search all 110 laboratories and open the corresponding source.

The site catalog and numerical results are in `src/data/benchmark.json`. The initial views and demonstration clips in `public/media` were rendered from the public benchmark configurations and reference actions. The task-distribution and failure-attribution figures come from the manuscript’s main text.

## Run locally

Use Node.js 20 or later. Run `npm ci` and `npm run dev` to start Vite, or `npm run build` to create the static site in `dist`. GitHub Actions deploys builds from `main` to GitHub Pages.

## Regenerate the overview film

The 2 min 33 s overview adapts the original V5 edit and stereo score. It combines the experiment mosaic, the manuscript results, five laboratory demonstrations, and three time-compressed measurement sequences. The Michelson, Millikan, and Franck–Hertz sequences follow the public reference actions through to the submitted quantity.

In a Python 3.10+ environment, clone the benchmark beside this site and run the commands below from this directory. The film renderer uses DejaVu Sans and DejaVu Sans Mono (regular and bold). On systems other than Debian or Ubuntu, set `PFE_FILM_FONTS` to the directory containing those font files.

```sh
git clone https://github.com/conctsai/pfe-bench ../pfe-bench
python -m pip install aiohttp playwright Pillow numpy imageio-ffmpeg
python -m playwright install chromium
python scripts/film/replay.py --benchmark ../pfe-bench --output film-work/replays
python scripts/film/build_overview.py --catalog src/data/benchmark.json --media public/media \
  --replays film-work/replays --work film-work/edit --output public/videos/overview-demo.mp4
```
