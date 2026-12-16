"use client";

import { useState, type ReactNode } from "react";
import type { Category } from "@/data/projects";

type Item = { slug: string; categories: Category[]; card: ReactNode };

export function ProjectFilters({items, categories}: {items: Item[]; categories: readonly Category[]}) {
  const [active, select] = useState<Category | "All">("All");
  const available = categories.filter(category => items.some(item => item.categories.includes(category)));
  return <>
    <div role="group" aria-label="Filter projects" className="filters">
      {(["All", ...available] as const).map(category => (
        <button type="button" key={category} aria-pressed={active === category}
          aria-controls="all-projects" onClick={() => select(category)}>{category}</button>
      ))}
    </div>
    <div id="all-projects" className="project-grid">
      {items.map(({slug, categories, card}) => (
        <div className="project-result" key={slug} hidden={active !== "All" && !categories.includes(active)}>
          {card}
        </div>
      ))}
    </div>
  </>;
}
