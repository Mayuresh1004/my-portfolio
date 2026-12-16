"use client";

import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function ExpandableProjects({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);

  useLayoutEffect(() => {
    const list = grid.current!;
    const button = toggle.current!;
    const panel = list.parentElement!.parentElement!;
    function measure() {
      // The grid stays at its natural height while the surrounding clip animates.
      const limit = Number(getComputedStyle(list).getPropertyValue("--visible"));
      const cards = Array.from(list.children) as HTMLElement[];
      const next = cards[limit];
      button.hidden = !next;
      panel.dataset.ready = String(Boolean(next));
      cards.forEach((card, i) => { card.inert = !expanded && i >= limit; });
      if (next) {
        panel.style.setProperty("--fold", next.offsetTop + 112 + "px");
        panel.style.setProperty("--full", list.offsetHeight + "px");
      }
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [expanded]);

  function change() {
    const firstHidden = grid.current!.querySelector<HTMLElement>("[inert]");
    const keyboard = toggle.current!.matches(":focus-visible");
    setExpanded(!expanded);
    if (!expanded && keyboard) {
      requestAnimationFrame(() => firstHidden?.focus({ preventScroll: true }));
    }
    if (expanded) {
      requestAnimationFrame(() => {
        const panel = grid.current!.parentElement!.parentElement!;
        const top = panel.getBoundingClientRect().top;
        const fold = parseFloat(getComputedStyle(panel).getPropertyValue("--fold"));
        if (top + fold < 80) {
          window.scrollBy({
            top: top + fold - innerHeight + 76,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          });
        }
      });
    }
  }

  return (
    <div className="project-panel" data-expanded={expanded}>
      <div className="project-clip">
        <div className="project-grid" id="project-list" ref={grid}>{children}</div>
      </div>
      <button hidden ref={toggle} className="project-toggle" aria-controls="project-list"
        type="button" aria-expanded={expanded} onClick={change}>
        {expanded ? "Show Less" : "Show More Projects"}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
