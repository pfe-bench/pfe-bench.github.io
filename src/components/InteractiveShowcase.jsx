import React, { useEffect, useRef, useState } from "react";
import PhysicalLaw from "./PhysicalLaw";
import { ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react";

const examples = [
  ["Mechanics", "pendulum-adjustable", "string-stiffness"],
  ["Optics", "michelson-doublet", "newtonrings"],
  ["Electromagnetism", "oscilloscope-xy", "microwave-bragg"],
  ["Thermodynamics", "heat-engine-pv", "thermocouple-step"],
  ["Modern Physics", "electron-diffraction", "franckhertz"],
];
const instrumentNames = [
  ["Adjustable pendulum", "Vibrating string"],
  ["Michelson interferometer", "Newton’s rings"],
  ["Oscilloscope", "Microwave Bragg diffraction"],
  ["Stirling engine", "Thermocouple step response"],
  ["Electron diffraction", "Franck–Hertz tube"],
];

function StudioClip({ lab, name }) {
  const ref = useRef(null);
  const manuallyPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const video = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function update() {
      if (!visible || document.hidden || motion.matches) video.pause();
      else if (!manuallyPaused.current && !video.ended) video.play().catch(() => {});
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.4;
        update();
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(video);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      video.pause();
    };
  }, []);
  function toggle() {
    const video = ref.current;
    if (!video.paused) {
      manuallyPaused.current = true;
      video.pause();
    } else {
      manuallyPaused.current = false;
      if (video.ended) video.currentTime = 0;
      video.play().catch(() => {});
    }
  }
  const action = ended ? "Replay" : playing ? "Pause" : "Play";
  const Icon = ended ? RotateCcw : playing ? Pause : Play;
  return (
    <div className="studio-stage">
      <video
        ref={ref}
        playsInline
        muted
        preload="metadata"
        poster={`media/studio/${lab.id}.webp`}
        src={`media/studio/${lab.id}.mp4`}
        aria-label={name + " studio demonstration"}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setEnded(true)}
      />
      <button
        className="studio-transport"
        type="button"
        onClick={toggle}
        aria-label={action + " " + name + " demonstration"}
      >
        <Icon size={14} aria-hidden="true" />
        {action}
      </button>
    </div>
  );
}

export default function InteractiveShowcase({ data, onSelectLab }) {
  const [section, setSection] = useState(1);
  const [choice, setChoice] = useState(1);
  const [parameters, setParameters] = useState({});
  const [discipline, ...ids] = examples[section];
  const tasks = ids.map((id) => data.labs.find((lab) => lab.id === id));
  const lab = tasks[choice - 1];
  return (
    <section className="section" id="showcase">
      <div className="container">
        <h2 className="section-title">Inside the laboratories</h2>
        <p className="section-sub">
          Watch the apparatus in motion, then move the slider to explore the physics behind the
          shot.
        </p>
        <div className="tabs" aria-label="Showcase discipline">
          {examples.map(([name], i) => (
            <button
              key={name}
              type="button"
              aria-pressed={section === i}
              onClick={() => {
                setSection(i);
                setChoice(1);
              }}
            >
              {name} <small>{data.disciplines[name]}</small>
            </button>
          ))}
        </div>
        <div className="showcase-panel">
          <div className="showcase-media">
            <StudioClip key={lab.id} lab={lab} name={instrumentNames[section][choice - 1]} />
          </div>
          <PhysicalLaw
            id={lab.id}
            parameter={parameters[lab.id]}
            onChange={(v) => setParameters((old) => ({ ...old, [lab.id]: v }))}
          />
          <div className="showcase-detail">
            <div className="showcase-caption">
              <p className="eyebrow">{discipline}</p>
              <h3 className="display">{lab.title}</h3>
              <p>{lab.goal}</p>
              <button type="button" className="text-link" onClick={() => onSelectLab(lab)}>
                Experiment details <ArrowUpRight size={15} />
              </button>
            </div>
            <div className="example-picker" aria-label="Example experiment">
              {tasks.map((example, i) => (
                <button
                  key={example.id}
                  aria-pressed={choice === i + 1}
                  onClick={() => setChoice(i + 1)}
                >
                  {instrumentNames[section][i]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
