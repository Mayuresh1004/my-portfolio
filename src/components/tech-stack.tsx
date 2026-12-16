"use client";

import { useState, type CSSProperties } from "react";
import { Cable, Database, Infinity as Loop, Route, Workflow, Wind, type LucideIcon } from "lucide-react";
import { categories, technologies, type Filter } from "@/data/technologies";

const symbols: Partial<Record<string, LucideIcon>> = {
  websocket: Cable, rest: Route, rag: Workflow, vectors: Database,
  cicd: Loop, framermotion: Wind,
};

export function TechStack({ mascot }: { mascot?: React.ReactNode }) {
  const [active, setActive] = useState<Filter>("All");
  const visible = technologies.filter(
    tech => active === "All" || tech.categories.includes(active)
  );

  return (
    <section className="stack" aria-labelledby="stack">
      <h2 id="stack"><span className="command" aria-hidden="true"><b>$</b> cat skills.json</span>Tech Stack{mascot}</h2>
      <div className="filters" role="group" aria-label="Filter technologies">
        {categories.map(category => (
          <button key={category} type="button" aria-pressed={active === category}
            aria-controls="technologies" onClick={() => setActive(category)}>
            {category}
          </button>
        ))}
      </div>
      <ul id="technologies" key={active} aria-label={active + " technologies"}>
        {visible.map(({ id, name, brandColor }) => {
          const Icon = symbols[id];
          return (
            <li key={id} style={{ "--brand": brandColor } as CSSProperties}>
              {Icon ? <Icon aria-hidden="true" /> : (
                <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                  <use href={"/assets/technologies.svg#" + id} />
                </svg>
              )}
              {name}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
