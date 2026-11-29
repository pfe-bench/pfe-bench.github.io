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
            <p className="eyebrow">{item.discipline}</p>
            <h2 id="inspector-title">{item.title}</h2>
          </div>
          <button className="btn icon" onClick={dismiss} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        <img src={item.thumb} alt={item.title + " in its initial laboratory configuration"} />
        <p>{item.goal}</p>
        <a className="btn" href={codeUrl + "/tree/main/tasks/" + item.id}>
          Experiment source ↗
        </a>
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
        <HeroSection />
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
