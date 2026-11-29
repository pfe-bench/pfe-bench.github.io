import React from "react";
export default function StatsRibbon() {
  return (
    <section className="stats-band" aria-label="Benchmark scale">
      <dl className="container">
        {[
          ["110", "Experiments"],
          ["5", "Disciplines"],
          ["38", "Instrument classes"],
          ["78", "Specialized apparatus classes"],
          ["1,056", "Interactive scene objects"],
        ].map(([n, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
