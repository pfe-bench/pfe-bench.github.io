import React, { useEffect, useRef, useState } from "react";
import PhysicalLaw from "./PhysicalLaw";
import { ArrowUpRight } from "lucide-react";

const examples = [
  ["Mechanics", "cart-collision-video-tracking", "pendulum-adjustable"],
  ["Optics", "michelson-doublet", "newtonrings"],
  ["Electromagnetism", "oscilloscope-xy", "hall"],
  ["Thermodynamics", "gas-adiabatic-ruchardt", "heat-engine-pv"],
  ["Modern Physics", "electron-diffraction", "oildrop"],
];
const instrumentNames = [
  ["Cart collision", "Adjustable pendulum"],
  ["Michelson interferometer", "Newton’s rings"],
  ["Oscilloscope", "Hall apparatus"],
  ["Rüchardt apparatus", "Stirling engine"],
  ["Electron diffraction", "Millikan oil drop"],
];

function ReferenceClip({ lab }) {
  const ref = useRef(null);
  useEffect(() => {
    const video = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause();
        else if (!motion.matches) video.play().catch(() => {});
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    const onPreferenceChange = () => {
      if (motion.matches) video.pause();
    };
    motion.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onPreferenceChange);
    };
  }, []);
  return (
    <video
      ref={ref}
      controls
      playsInline
      muted
      loop
      preload="metadata"
      poster={lab.thumb}
      src={"media/clips/" + lab.id + ".mp4"}
      aria-label={lab.title + " reference demonstration"}
    />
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
          Explore the 3D laboratories alongside live physical-law controls. Watch a reference
          demonstration and move the slider to see how the instrument responds in the diagram.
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
            <ReferenceClip key={lab.id} lab={lab} />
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
