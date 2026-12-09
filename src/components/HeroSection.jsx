import React, { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export default function HeroSection() {
  const filmRef = useRef(null);
  useEffect(() => {
    const film = filmRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let pausedByViewer = false;

    function updatePlayback() {
      if (!inView || document.hidden || motion.matches) film.pause();
      else if (!pausedByViewer) film.play().catch(() => {});
    }
    function rememberPause() {
      if (inView && !document.hidden && !motion.matches) pausedByViewer = true;
    }
    function rememberPlay() {
      pausedByViewer = false;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.4;
        updatePlayback();
      },
      { threshold: 0.4 },
    );
    observer.observe(film);
    film.addEventListener("pause", rememberPause);
    film.addEventListener("play", rememberPlay);
    motion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      observer.disconnect();
      film.removeEventListener("pause", rememberPause);
      film.removeEventListener("play", rememberPlay);
      motion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      film.pause();
    };
  }, []);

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
            <a
              className="btn btn-primary"
              href="https://github.com/conctsai/pfe-bench/blob/main/Physics_First_Exam.pdf"
            >
              Paper (PDF) <ArrowUpRight size={15} />
            </a>
            <a className="btn" href="https://github.com/conctsai/pfe-bench">
              GitHub <ArrowUpRight size={15} />
            </a>
            <a className="btn" href="https://huggingface.co/datasets/conctsai/pfe-bench">
              Hugging Face <ArrowUpRight size={15} />
            </a>
            <a className="btn" href="#leaderboard">
              Results <ArrowDown size={15} />
            </a>
          </div>
        </div>
        <figure className="hero-plate">
          <video
            ref={filmRef}
            src="videos/overview-demo.mp4?cut=studio"
            poster="videos/overview-demo.webp"
            controls
            muted
            loop
            playsInline
            preload="metadata"
            aria-labelledby="overview-title"
          />
          <figcaption>
            <span id="overview-title">Physics First Exam overview</span>
            <span>3:01</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
