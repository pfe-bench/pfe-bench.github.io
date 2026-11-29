import React, { useState } from "react";
import { Search, ArrowUpRight } from "lucide-react";

const pageSize = 12;
export default function LabsCatalogSection({ data, onSelectLab }) {
  const [query, setQuery] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const text = query.trim().toLowerCase();
  const results = data.labs.filter(
    (lab) =>
      (!discipline || lab.discipline === discipline) &&
      [lab.title, lab.goal, lab.id, lab.discipline].some((value) =>
        value.toLowerCase().includes(text),
      ),
  );
  return (
    <section className="section" id="labs">
      <div className="container">
        <h2 className="section-title">Experiment catalog</h2>
        <div className="catalog-controls">
          <label className="search-field">
            <Search size={17} />
            <input
              type="search"
              aria-label="Search experiments"
              placeholder="Search experiments or measurement goals"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(pageSize);
              }}
            />
          </label>
          <select
            aria-label="Filter catalog by discipline"
            value={discipline}
            onChange={(e) => {
              setDiscipline(e.target.value);
              setLimit(pageSize);
            }}
          >
            <option value="">All disciplines</option>
            {Object.keys(data.disciplines).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <output aria-live="polite">
            {results.length} of {data.labs.length} experiments
          </output>
        </div>
        <div className="catalog-grid">
          {results.slice(0, limit).map((lab) => (
            <button key={lab.id} className="lab-card" onClick={() => onSelectLab(lab)}>
              <img src={lab.thumb} alt="" loading="lazy" width="800" height="450" />
              <span className="lab-info">
                <small>{lab.discipline}</small>
                <strong>{lab.title}</strong>
                <ArrowUpRight size={16} />
              </span>
            </button>
          ))}
        </div>
        {results.length === 0 && (
          <p className="empty-state">No matching experiments. Try another term or discipline.</p>
        )}
        {limit < results.length && (
          <button className="btn show-more" onClick={() => setLimit(limit + pageSize)}>
            Show more experiments
          </button>
        )}
      </div>
    </section>
  );
}
