import React, { useEffect, useRef, useState } from "react";

const overall = "Overall";

function ScoreBars({ rows }) {
  const chart = useRef(null);
  const [elapsed, setElapsed] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? Infinity : 0,
  );

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let observer;
    const finish = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      setElapsed(Infinity);
    };
    const onPreferenceChange = () => {
      if (motion.matches) finish();
    };
    if (motion.matches || !window.IntersectionObserver) {
      finish();
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          const start = performance.now();
          const tick = (now) => {
            const age = now - start;
            setElapsed(age);
            if (age < 870 + rows.length * 45) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        },
        { threshold: 0.08 },
      );
      observer.observe(chart.current);
    }
    motion.addEventListener("change", onPreferenceChange);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", onPreferenceChange);
    };
  }, [rows.length]);

  return (
    <div ref={chart} className="score-bars">
      <div className="score-axis" aria-hidden="true">
        <span>Model / harness</span>
        <div>
          {[0, 25, 50, 75, 100].map((tick) => (
            <i key={tick}>{tick}%</i>
          ))}
        </div>
        <span>Pass rate</span>
      </div>
      {rows.map(({ model, harness, rate }, index) => {
        const fraction = Math.min(1, Math.max(0, (elapsed - index * 45) / 850));
        const value = rate * (1 - Math.pow(1 - fraction, 3));
        return (
          <div className="score-row" data-harness={harness} key={model + harness}>
            <div className="score-model">
              <strong>{model}</strong>
              <small>{harness}</small>
            </div>
            <div
              className="score-track"
              role="meter"
              aria-label={model + " with " + harness + " pass rate"}
              aria-valuenow={rate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={rate.toFixed(1) + "%"}
            >
              <div className="score-fill" style={{ width: value + "%" }} />
            </div>
            <span className="score-value" aria-hidden="true">
              {value.toFixed(1)}
              <small>%</small>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function PerformanceChart({ data }) {
  const [discipline, setDiscipline] = useState(overall);
  const disciplines = Object.keys(data.disciplines);
  const column = disciplines.indexOf(discipline);
  const rows = data.pairs
    .map((pair) => ({
      ...pair,
      rate: column < 0 ? pair.overall : pair.disciplines[column],
    }))
    .sort((a, b) => b.rate - a.rate);
  const count = column < 0 ? data.labs.length : data.disciplines[discipline];
  return (
    <figure className="performance-chart" aria-labelledby="performance-title">
      <div className="performance-heading">
        <figcaption id="performance-title">
          Pass rate <span> / {count} experiments</span>
        </figcaption>
        <label>
          Discipline{" "}
          <select value={discipline} onChange={(event) => setDiscipline(event.target.value)}>
            {[overall, ...disciplines].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <ScoreBars key={discipline} rows={rows} />
    </figure>
  );
}
