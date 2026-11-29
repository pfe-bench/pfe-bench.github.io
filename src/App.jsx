import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import data from "./data/benchmark.json";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import StatsRibbon from "./components/StatsRibbon";
import InteractiveShowcase from "./components/InteractiveShowcase";
import ProtocolSection from "./components/ProtocolSection";
import LeaderboardSection from "./components/LeaderboardSection";
import TaskGlobe3D from "./components/TaskGlobe3D";
import LabsCatalogSection from "./components/LabsCatalogSection";
import CitationFooter from "./components/CitationFooter";

const codeUrl = "https://github.com/conctsai/pfe-bench";

function Inspector({ item, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function dismiss() {
    ref.current.close();
    close();
  }
  const film = item === "film";
  return (
    <dialog
      ref={ref}
      className="inspector"
      aria-labelledby="inspector-title"
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <article>
        <div className="inspector-heading">
          <div>
            <p className="eyebrow">{film ? "Project overview" : item.discipline}</p>
            <h2 id="inspector-title">{film ? "Physics First Exam" : item.title}</h2>
          </div>
          <button className="btn icon" onClick={dismiss} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        {film ? (
          <>
            <video
              controls
              autoPlay
              playsInline
              src="videos/overview-demo.mp4"
              poster="media/labs/electron-diffraction.webp"
              aria-label="Physics First Exam overview film"
            />
            <p>
              See the five disciplines and model results, then follow three time-compressed
              reference experiments from the first view to the final measurement. The film has an
              instrumental score.
            </p>
          </>
        ) : (
          <>
            <img src={item.thumb} alt={item.title + " in its initial laboratory configuration"} />
            <p>{item.goal}</p>
            <a className="btn" href={codeUrl + "/tree/main/tasks/" + item.id}>
              Experiment source ↗
            </a>
          </>
        )}
      </article>
    </dialog>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("pfe-theme") || "light";
    } catch {
      return "light";
    }
  });
  const [item, setItem] = useState(null);
  useLayoutEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("pfe-theme", theme);
    } catch {
      /* Optional storage. */
    }
  }, [theme]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar theme={theme} onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")} />
      <main id="main">
        <HeroSection onOpenFilm={() => setItem("film")} />
        <StatsRibbon />
        <InteractiveShowcase data={data} onSelectLab={setItem} />
        <LeaderboardSection data={data} />
        <ProtocolSection />
        <TaskGlobe3D data={data} onSelectLab={setItem} />
        <LabsCatalogSection data={data} onSelectLab={setItem} />
      </main>
      <CitationFooter />
      {item && <Inspector item={item} close={() => setItem(null)} />}
    </>
  );
}
