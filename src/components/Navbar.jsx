import React from "react";
import { Atom, Moon, Sun } from "lucide-react";

export default function Navbar({ theme, onToggleTheme }) {
  return (
    <header className="masthead">
      <div className="container masthead-inner">
        <a href="#top" className="brand">
          <Atom size={22} />
          <span>Physics First Exam</span>
        </a>
        <nav aria-label="Sections">
          {[
            ["showcase", "Experiments"],
            ["leaderboard", "Performance"],
            ["protocol", "Protocol"],
            ["labs", "Catalog"],
            ["paper", "Paper"],
          ].map(([id, name]) => (
            <a key={id} href={"#" + id}>
              {name}
            </a>
          ))}
        </nav>
        <button
          className="btn icon"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
