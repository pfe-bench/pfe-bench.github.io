import React, { useState } from "react";
import PerformanceChart from "./PerformanceChart";

export default function LeaderboardSection({ data }) {
  const [view, setView] = useState("Pass rates");
  const rates = view === "Pass rates";
  return (
    <section className="section" id="leaderboard">
      <div className="container">
        <h2 className="section-title">Performance</h2>
        <p className="section-sub">
          The paper compares six models across nine model–harness pairs.
          GPT-6-Astra with Codex reaches 50.0% overall. All six open-weight
          pairs score below 12%.
        </p>
        <PerformanceChart data={data} />
        <h3 className="table-title">Results by model and harness</h3>
        <div className="tabs results-tabs" aria-label="Results metric">
          {["Pass rates", "Resource use"].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
        <div
          className="table-scroll"
          tabIndex="0"
          role="region"
          aria-label="Manuscript results, horizontally scrollable"
        >
          <table className="results">
            <caption>
              {rates
                ? "Pass rate (%), overall and by discipline. Counts in parentheses give the number of experiments."
                : "Mean environment steps, input plus output tokens in millions, and cache-aware API cost per task."}
            </caption>
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">Harness</th>
                <th scope="col">Overall (%)</th>
                {(rates
                  ? Object.entries(data.disciplines).map(
                      ([d, n]) => d + " (" + n + ")",
                    )
                  : ["Steps", "Tokens (M)", "Cost (USD)"]
                ).map((s) => (
                  <th scope="col" key={s}>
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.pairs.map((p, i) => (
                <tr
                  key={p.model + p.harness}
                  className={i === 0 ? "leading" : ""}
                >
                  <th scope="row">
                    {p.model}
                    {p.openWeight && <sup title="Open-weight model">†</sup>}
                  </th>
                  <td>{p.harness}</td>
                  <td className="overall">{p.overall.toFixed(1)}</td>
                  {(rates
                    ? p.disciplines.map((n) => n.toFixed(1))
                    : [
                        p.steps.toFixed(1),
                        p.tokens.toFixed(2),
                        "$" + p.cost.toFixed(2),
                      ]
                  ).map((val, j) => (
                    <td key={j}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="source-note">
          † Open-weight model. Values transcribed from the main results table in
          the manuscript.
        </p>
        <div className="analysis-layout">
          <div>
            <h3 className="section-title">Where experiments break down</h3>
            <p>
              For DeepSeek-V4.1-Flash with Codex, visual perception and embodied
              control account for 62.2% of failures. For GPT-6-Astra with Codex,
              83.6% of failures arise in experimental practice.
            </p>
            <p>
              Uncorrected measurement error is the largest single category for
              GPT-6-Astra. Examples include skipping a zero-offset check or
              failing to subtract a background reading.
            </p>
          </div>
          <a
            href="media/figures/failure-attribution.webp"
            aria-label="Open the full-size failure attribution figure"
          >
            <img
              src="media/figures/failure-attribution.webp"
              loading="lazy"
              alt="Paper figure comparing failure categories for three Codex models, grouped into perception, embodied control, and experimental practice."
            />
          </a>
        </div>
      </div>
    </section>
  );
}
