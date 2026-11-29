// The Michelson shot from V5 physics_data.mjs, with a two-line source and a longer mirror scan.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [source, dest] = process.argv.slice(2);
const load = (name) => import(pathToFileURL(path.resolve(source, name)).href);
const { createMichelsonWorld } = await load("world.js");
const { fieldGrid, positionReading, detectorSignal, powerReading } = await load("physics.js");
const smooth = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
const fps = 24,
  centerNm = 590,
  fringeTravel = (centerNm * 1e-6) / 2;
const world = await createMichelsonWorld({
  task: "michelson-doublet",
  seed: 1,
  instrument: { readout: "digital" },
  initial: {
    separation: 1.1,
    drive: -0.18,
    coarse: -6,
    backlash: 0.008,
    preload: 0.5,
    waist: 0.012,
    sourcePower: 1400,
    screenDistance: 220,
    tilts: { moving: { u: 0.00065, v: 0.00012 }, fixed: { u: 0, v: 0 } },
  },
});
const fields = path.join(dest, "fields");
fs.mkdirSync(fields, { recursive: true });
const frames = [];
for (let i = 0; i < 36 * fps; i++) {
  const t = i / fps,
    s = world.state;
  const u = 0.00065 * (1 - smooth((t - 8) / 7));
  const v = 0.00012 * (1 - smooth((t - 13) / 5));
  world.turn("moving:u", (u - s.arms.moving.tiltU) / 0.001);
  world.turn("moving:v", (v - s.arms.moving.tiltV) / 0.001);
  if (s.arms.moving.open !== !(t >= 4 && t < 6)) world.press("moving:shutter");
  if (s.arms.fixed.open !== !(t >= 6 && t < 8)) world.press("fixed:shutter");

  // Sample at the same carrier phase so the two-line contrast envelope is visible on film.
  const steps = Math.max(0, Math.min(12 * fps, i - 18 * fps));
  const drive = -0.18 + steps * 3 * fringeTravel;
  world.turn("drive:fine", (drive - s.drive) / 0.01);
  world.advance(1 / fps);
  const field = fieldGrid(s, 512, 34, 0.025);
  const gray = Buffer.from(field.map((x) => Math.round(255 * (1 - Math.exp(-x * 0.65)))));
  const file = String(i).padStart(4, "0") + ".pgm";
  fs.writeFileSync(
    path.join(fields, file),
    Buffer.concat([Buffer.from("P5\n512 512\n255\n"), gray]),
  );

  // Four detector samples over one carrier fringe give local modulation / mean irradiance.
  const readings = [0, 1, 2, 3].map(
    (j) => detectorSignal({ ...s, q: s.q + (j * fringeTravel) / 4 }) - s.dark,
  );
  const visibility =
    (2 * Math.hypot(readings[0] - readings[2], readings[1] - readings[3])) /
    readings.reduce((a, b) => a + b);
  frames.push({
    drive: s.drive,
    q: s.q,
    coarse: s.coarse,
    position: positionReading(s),
    power: powerReading(s),
    visibility,
  });
}
const scan = frames.slice(18 * fps, 30 * fps + 1);
const start = scan[0].position;
const minima = scan.flatMap((f, i) =>
  i > 0 &&
  i + 1 < scan.length &&
  f.visibility < scan[i - 1].visibility &&
  f.visibility < scan[i + 1].visibility
    ? [(f.position - start) * 1000]
    : [],
);
if (minima.length !== 2)
  throw Error("The cut must show two observed visibility minima: " + minima.join(", "));
fs.writeFileSync(path.join(dest, "scan.json"), JSON.stringify({ centerNm, frames, minima, start }));
console.log("Recorded visibility minima (mirror travel, µm):", minima);
world.destroy();
