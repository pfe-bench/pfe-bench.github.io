import React, { useId } from "react";

const laws = {
  "cart-collision-video-tracking": [
    "Elastic collision",
    "Mass ratio m₂/m₁",
    "",
    0.4,
    3,
    0.05,
    1.5,
    "#f5b841",
    "v₁′ = (1 − r)v₀/(1 + r)",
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
  hall: ["Hall effect", "Magnetic field", "T", -0.6, 0.6, 0.02, 0.24, "#34d399", "Vₕ = IB/(nqt)"],
  "gas-adiabatic-ruchardt": [
    "Adiabatic compression",
    "Heat-capacity ratio γ",
    "",
    1.1,
    1.67,
    0.01,
    1.4,
    "#fb8b9d",
    "P/P₁ = (V₁/V)ᵞ",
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
  oildrop: [
    "Millikan force balance",
    "Electric field",
    "kV/m",
    0,
    100,
    1,
    48,
    "#b79aff",
    "Fₑ = qE",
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
  if (id === "cart-collision-video-tracking") {
    const vel = (1 - v) / (1 + v),
      v2 = 2 / (1 + v);
    return [
      <g>
        {line(10, 98, 187, 98, "#7594a4")}
        <rect x="24" y="68" width="36" height="28" rx="4" fill="#286984" />
        <rect x="109" y="63" width={22 + v * 11} height="33" rx="4" fill={color} />
        {arrow(42, 55, vel * 47, 0, "#61c8f4")}
        {arrow(129, 40, v2 * 37, 0)}
      </g>,
      "Cart velocities",
      vel.toFixed(2) + " / " + v2.toFixed(2) + " m/s",
      "Elastic limit · first cart starts at 1 m/s.",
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
  if (id === "hall") {
    return [
      <g>
        <rect x="28" y="50" width="137" height="29" rx="6" fill="#25564d" />
        {arrow(37, 65, 75, 0)}
        {arrow(97, 65, 0, -v * 67, "#f6c56c")}
      </g>,
      "Hall voltage",
      (v * 0.62415).toFixed(3) + " mV",
      "I = 10 mA · n = 10²³ m⁻³ · q = +e · t = 1 mm.",
    ];
  }
  if (id === "gas-adiabatic-ruchardt") {
    return [
      <g>
        {line(22, 15, 22, 111, "#768993")}
        {line(22, 111, 179, 111, "#768993")}
        {plot(curve(75, (t) => [28 + 142 * t, 108 - 92 * Math.pow(0.55 / (0.55 + 0.95 * t), v)]))}
      </g>,
      "Pressure at 75% volume",
      Math.pow(1 / 0.75, v).toFixed(3) + " × P₁",
      "Illustrative adiabatic pressure–volume curve.",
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
      {line(32, 18, 163, 18, "#9cb1b8", 5)}
      {line(32, 111, 163, 111, "#9cb1b8", 5)}
      {circle(90, 72, 7, color, color)}
      {arrow(90, 62, 0, -v * 0.4)}
      {arrow(103, 75, 0, 26, "#f3b76a")}
    </g>,
    "Electric force",
    (3.204e-19 * v * 1e3 * 1e15).toFixed(2) + " fN",
    "Illustrative droplet with charge +2e. Gold shows its weight.",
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
