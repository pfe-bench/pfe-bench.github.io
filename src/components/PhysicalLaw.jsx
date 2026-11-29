import React, { useId } from "react";

const laws = {
  "string-stiffness": [
    "Standing waves",
    "Linear density",
    "g/m",
    0.5,
    3.0,
    0.05,
    1.5,
    "#f5b841",
    "ω² = (Tk² + EI k⁴)/μ",
  ],
  "pendulum-adjustable": [
    "Small-angle pendulum",
    "Length",
    "m",
    0.25,
    1.5,
    0.01,
    0.8,
    "#f5b841",
    "T = 2π√(L/g)",
  ],
  "michelson-doublet": [
    "Michelson interference",
    "Mirror travel",
    "µm",
    0,
    180,
    0.05,
    20,
    "#38bdf8",
    "V = |cos(2πd Δσ)|",
  ],
  newtonrings: [
    "Newton’s rings",
    "Lens radius of curvature",
    "m",
    0.3,
    1.7,
    0.02,
    1,
    "#38bdf8",
    "rₘ² = mλR",
  ],
  "oscilloscope-xy": [
    "Lissajous figure",
    "Phase shift",
    "rad",
    0,
    3.14,
    0.02,
    0.76,
    "#34d399",
    "x = sin(3ωt + φ),  y = sin(2ωt)",
  ],
  "microwave-bragg": [
    "Bragg diffraction",
    "Plane spacing",
    "mm",
    18,
    42,
    0.5,
    30,
    "#34d399",
    "2d sin θ = λ",
  ],
  "thermocouple-step": [
    "Thermocouple response",
    "Time constant",
    "s",
    0.4,
    4.0,
    0.05,
    1.8,
    "#fb8b9d",
    "ΔV(t)/ΔV∞ = 1 − exp(−t/τ)",
  ],
  "heat-engine-pv": [
    "Stirling cycle",
    "Hot reservoir",
    "K",
    320,
    470,
    2,
    380,
    "#fb8b9d",
    "W = nR ΔT ln(V₂/V₁)",
  ],
  "electron-diffraction": [
    "Electron diffraction",
    "Accelerating voltage",
    "kV",
    2,
    6,
    0.1,
    4,
    "#b79aff",
    "λ = h/√(2mₑeU)",
  ],
  franckhertz: [
    "Franck–Hertz excitation",
    "Spacing of current minima",
    "V",
    4,
    13,
    0.1,
    11,
    "#b79aff",
    "ΔE = e ΔU",
  ],
};
function curve(count, makePoint) {
  return Array.from({ length: count }, (_, i) => makePoint(i / (count - 1)).join(",")).join(" ");
}
function scene(id, v, color) {
  const line = (x1, y1, x2, y2, stroke = color, width = 2) => (
    <line {...{ x1, y1, x2, y2, stroke }} strokeWidth={width} />
  );
  const plot = (points, fill = "none") => (
    <polyline points={points} fill={fill} stroke={color} strokeWidth="2.7" strokeLinejoin="round" />
  );
  const circle = (x, y, r, stroke = color, fill = "none") => (
    <circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth="2" />
  );
  const arrow = (x, y, dx, dy, stroke = color) => {
    const len = Math.hypot(dx, dy);
    if (len < 1) return null;
    const a = Math.atan2(dy, dx),
      end = [x + dx, y + dy];
    return (
      <g>
        {line(x, y, ...end, stroke, 3)}
        <path
          fill={stroke}
          d={
            "M" +
            end +
            " l" +
            [-8 * Math.cos(a - 0.45), -8 * Math.sin(a - 0.45)] +
            " L" +
            [end[0] - 8 * Math.cos(a + 0.45), end[1] - 8 * Math.sin(a + 0.45)] +
            " Z"
          }
        />
      </g>
    );
  };
  if (id === "string-stiffness") {
    const waveNumber = 3 * Math.PI;
    const frequency =
      Math.sqrt((4 * waveNumber ** 2 + 0.0002 * waveNumber ** 4) / (v / 1000)) / (2 * Math.PI);
    return [
      <g>
        {line(12, 65, 181, 65, "#738591")}
        {plot(
          curve(121, (t) => [
            12 + 169 * t,
            65 + 30 * Math.cos(2 * Math.PI * frequency * 0.018) * Math.sin(3 * Math.PI * t),
          ]),
        )}
        {circle(12, 65, 3, color, color)}
        {circle(181, 65, 3, color, color)}
      </g>,
      "Third-mode frequency",
      frequency.toFixed(1) + " Hz",
      "At 18 ms · length 1 m · tension 4 N · EI = 0.0002 N·m².",
    ];
  }
  if (id === "pendulum-adjustable") {
    const h = 36 + v * 42;
    return [
      <g>
        {line(66, 17, 135, 17, "#839eac")}
        {line(96, 19, 96 + h * 0.36, 18 + h)}
        {circle(96 + h * 0.36, 18 + h, 9, color, color)}
        <path d="M60 83 Q95 115 140 81" fill="none" stroke="#65949c" strokeDasharray="4 5" />
      </g>,
      "Period",
      (2 * Math.PI * Math.sqrt(v / 9.81)).toFixed(2) + " s",
      "Small oscillations · illustrative g = 9.81 m/s².",
    ];
  }
  if (id === "michelson-doublet" || id === "newtonrings") {
    const mic = id === "michelson-doublet";
    // Equal intensities at 589 and 590 nm, with two-way mirror travel in nm.
    const pathDifference = 2 * v * 1000;
    const shift = (pathDifference * (1 / 589 + 1 / 590)) / 2;
    const modulation = Math.cos(Math.PI * pathDifference * (1 / 589 - 1 / 590));
    const visibility = Math.abs(modulation);
    const phase = (shift + (modulation < 0 ? 0.5 : 0)) % 1;
    const rings = Array.from({ length: 6 }, (_, i) => {
      const r = mic ? Math.sqrt((i + phase) * 550) : Math.sqrt((i + 1) * v) * 18;
      return r < 56 ? (
        <circle
          key={i}
          cx="97"
          cy="66"
          r={r}
          fill="none"
          stroke={color}
          opacity={mic ? visibility : 1}
          strokeWidth="2.7"
        />
      ) : null;
    });
    return [
      <g>
        {circle(97, 66, 59, "#455965", "#0a151d")}
        {rings}
        {mic && (
          <circle
            cx="97"
            cy="66"
            r="4"
            fill={color}
            opacity={(1 + modulation * Math.cos(2 * Math.PI * shift)) / 2}
          />
        )}
      </g>,
      mic ? "Fringe visibility" : "First dark-ring radius",
      mic ? (100 * visibility).toFixed(1) + "%" : (1000 * Math.sqrt(589e-9 * v)).toFixed(2) + " mm",
      mic
        ? shift.toFixed(2) + " fringes shifted · example doublet at 589 and 590 nm."
        : "Reflected light · λ = 589 nm.",
    ];
  }
  if (id === "oscilloscope-xy") {
    return [
      <g>
        <rect x="11" y="9" width="173" height="113" rx="9" fill="#09211c" stroke="#386d5e" />
        {plot(
          curve(241, (t) => [
            97 + 72 * Math.sin(6 * Math.PI * t + v),
            65 + 47 * Math.sin(4 * Math.PI * t),
          ]),
        )}
      </g>,
      "Phase offset",
      Math.round((v * 180) / Math.PI) + "°",
      "X and Y frequencies have a 3:2 ratio.",
    ];
  }
  if (id === "microwave-bragg") {
    const theta = Math.asin(30 / (2 * v));
    const span = 70 * Math.cos(theta),
      rise = 70 * Math.sin(theta);
    return [
      <g>
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1="22"
            x2="172"
            y1={76 + (i * v) / 2}
            y2={76 + (i * v) / 2}
            stroke="#71838e"
          />
        ))}
        {arrow(97 - span, 76 - rise, span, rise)}
        {arrow(97, 76, span, -rise)}
      </g>,
      "First-order Bragg angle",
      ((theta * 180) / Math.PI).toFixed(1) + "°",
      "Microwaves of wavelength 30 mm · angle measured from the lattice plane.",
    ];
  }
  if (id === "thermocouple-step") {
    return [
      <g>
        {line(20, 14, 20, 111, "#768993")}
        {line(20, 111, 182, 111, "#768993")}
        {plot(curve(101, (t) => [20 + 160 * t, 111 - 88 * (1 - Math.exp((-10 * t) / v))]))}
        {[0.5, 0.9].map((p) => (
          <circle key={p} cx={20 - 16 * v * Math.log(1 - p)} cy={111 - 88 * p} r="4" fill={color} />
        ))}
      </g>,
      "50% / 90% response time",
      (v * Math.log(2)).toFixed(2) + " / " + (v * Math.log(10)).toFixed(2) + " s",
      "First-order response to a step in bath temperature.",
    ];
  }
  if (id === "heat-engine-pv") {
    const x = (t) => 29 + t * 141,
      y = (temp, t) => 121 - (91 * (temp / 470)) / (1 + (90 / 55 - 1) * t);
    const pts =
      curve(46, (t) => [x(t), y(v, t)]) +
      " " +
      curve(46, (t) => [x(1 - t), y(300, 1 - t)]) +
      " " +
      [x(0), y(v, 0)].join(",");
    return [
      <g>
        {line(20, 12, 20, 115, "#768993")}
        {line(20, 115, 178, 115, "#768993")}
        {plot(pts, "#573947")}
      </g>,
      "Net cycle work",
      (8.314 * (v - 300) * Math.log(90 / 55)).toFixed(0) + " J/mol",
      "Ideal gas · cold reservoir 300 K · 55–90 mL.",
    ];
  }
  if (id === "electron-diffraction") {
    const r = 32 / Math.sqrt(v / 2);
    return [
      <g>
        {circle(97, 65, 58, "#4a6260", "#08201a")}
        {circle(97, 65, r, "#5ce0a6")}
        {circle(97, 65, r * 1.72)}
        {circle(97, 65, 2, "#d0f8ee", "#d0f8ee")}
      </g>,
      "de Broglie wavelength",
      (1226 / Math.sqrt(1000 * v)).toFixed(1) + " pm",
      "Nonrelativistic electrons · ring radii scale with 1/√U.",
    ];
  }
  return [
    <g>
      {line(17, 20, 17, 108, "#768993")}
      {line(17, 108, 183, 108, "#768993")}
      {plot(
        curve(180, (t) => [
          18 + 163 * t,
          104 - (22 + 46 * t) * (1 + 0.6 * Math.cos((2 * Math.PI * 40 * t) / v)),
        ]),
      )}
    </g>,
    "First excitation energy",
    v.toFixed(1) + " eV",
    "Illustrative current trace over 0–40 V. Adjacent dips are separated by ΔU.",
  ];
}

export default function PhysicalLaw({ id, parameter, onChange }) {
  const [name, control, unit, min, max, step, initial, color, formula] = laws[id];
  const value = parameter ?? initial;
  const controlId = useId();
  const [graphic, label, result, note] = scene(id, value, color);
  return (
    <div
      className="law"
      style={{
        "--law-color": color,
        "--slider-fill": ((value - min) / (max - min)) * 100 + "%",
      }}
    >
      <div className="law-head">
        <div>
          <span className="law-kicker">Interactive physical law</span>
          <h4>{name}</h4>
        </div>
        <span className="law-formula">{formula}</span>
      </div>
      <div className="law-plot">
        <svg aria-hidden="true" viewBox="0 0 195 132">
          {graphic}
        </svg>
        <div>
          <small>{label}</small>
          <output htmlFor={controlId}>{result}</output>
          <p>{note}</p>
        </div>
      </div>
      <label htmlFor={controlId}>
        {control}
        <span>
          {Number(value.toFixed(2))} {unit}
        </span>
      </label>
      <input
        id={controlId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={value + " " + unit}
      />
    </div>
  );
}
