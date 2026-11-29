import React from "react";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";

export default function HeroSection({ onOpenFilm }) {
  return (
    <section id="top" className="hero-paper">
      <div className="container hero-layout">
        <div className="hero-copy">
          <h1 className="display">
            Physics
            <br />
            <span className="exam-name">
              First Exam<span aria-hidden="true">.</span>
            </span>
          </h1>
          <p className="hero-question">
            Can Frontier Agents Complete Foundational Physics Experiments?
          </p>
          <p className="hero-description">
            A benchmark of 110 undergraduate physics experiments across five disciplines, from
            measuring local gravity with a pendulum to resolving crystal plane spacings by electron
            diffraction. The labs alter physical constants, so agents must determine their values by
            measurement.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#leaderboard">
              Paper results <ArrowDown size={15} />
            </a>
            <a className="btn" href="https://github.com/conctsai/pfe-bench">
              Code &amp; dataset <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <figure className="hero-plate">
          <button
            className="plate-play"
            onClick={onOpenFilm}
            aria-label="Play the laboratory overview"
          >
            <img
              src="media/labs/electron-diffraction.webp"
              fetchPriority="high"
              alt="Electron diffraction apparatus in the simulated modern physics laboratory"
            />
            <span>
              <Play size={16} fill="currentColor" /> Watch overview
            </span>
          </button>
          <figcaption>
            <span>Electron diffraction</span>
            <span>Modern physics</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
