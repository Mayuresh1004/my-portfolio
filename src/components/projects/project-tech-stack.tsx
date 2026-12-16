"use client";

import { useState, type ReactNode } from "react";

export function ProjectTechStack({ names, children }: { names: string[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="project-tech" aria-expanded={open}
      aria-label={"Technologies: " + names.join(", ")}
      onClick={() => setOpen(!open)} onBlur={() => setOpen(false)}
      onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
      {children}
      {open && <span className="tech-pop" aria-hidden="true">{names.join(" · ")}</span>}
    </button>
  );
}
