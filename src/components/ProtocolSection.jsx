import React from "react";
import { Focus, SlidersHorizontal, ListChecks } from "lucide-react";

export default function ProtocolSection() {
  return (
    <section className="section protocol" id="protocol">
      <div className="container">
        <h2 className="section-title">Evaluation protocol</h2>
        <p className="section-sub">
          Each agent gets a measurement goal, one attempt, and up to 500 tool calls. The apparatus
          returns a fresh view after each action.
        </p>
        <ol className="protocol-steps">
          <li>
            <Focus aria-hidden="true" />
            <h3>Read the apparatus</h3>
            <p>
              Inspect a 1280 × 720 RGB image and the step status. Change the camera angle or zoom to
              read a scale, a dial, or a fringe pattern.
            </p>
          </li>
          <li>
            <SlidersHorizontal aria-hidden="true" />
            <h3>Take measurements</h3>
            <p>
              Pick, move, rotate, and release components. Turn knobs or press switches at image
              coordinates. Advance simulated time to observe motion.
            </p>
          </li>
          <li>
            <ListChecks aria-hidden="true" />
            <h3>Submit the result</h3>
            <p>
              Calculate the physical quantities and submit them together. A task passes when every
              estimate lies within its tolerance, calibrated to instrument resolution and
              measurement uncertainty.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
