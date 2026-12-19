"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Tooltip } from "./tooltip";

let paused = false;
const listeners = new Set<() => void>();
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function readPause() { return paused; }
function initialPause() { return false; }

export function SpriteMotionControl() {
  const isPaused = useSyncExternalStore(subscribe, readPause, initialPause);
  return <button type="button" className="sprite-motion"
    onClick={() => { paused = !paused; listeners.forEach(listener => listener()); }}>
    {isPaused ? "Play Pokémon animations" : "Pause Pokémon animations"}
  </button>;
}

// Keep the sheet on its exact visibility boundary. Give GIFs a short decode lead.
const observers = new Map<string, IntersectionObserver>();
const observed = new Map<HTMLElement, (visible: boolean) => void>();
function observe(node: HTMLElement, rootMargin: string, onChange: (visible: boolean) => void) {
  const observer = observers.get(rootMargin) ?? new IntersectionObserver(entries => {
    for (const entry of entries) observed.get(entry.target as HTMLElement)?.(entry.isIntersecting);
  }, {rootMargin});
  observers.set(rootMargin, observer);
  observed.set(node, onChange);
  observer.observe(node);
  return () => {
    observer.unobserve(node);
    observed.delete(node);
    if (!observed.size) {
      observers.forEach(item => item.disconnect());
      observers.clear();
    }
  };
}

type SpriteProps = {
  name: string; number: string; src: string; still?: string;
  sheet?: boolean; className?: string; tooltip?: boolean;
};

export function PokemonSprite({ name, number, src, still, sheet, className, tooltip = true }: SpriteProps) {
  const isPaused = useSyncExternalStore(subscribe, readPause, initialPause);
  const [nearby, setNearby] = useState(false);
  const target = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = target.current;
    if (!node) return;
    let visible = !("IntersectionObserver" in window);
    function update() {
      const active = visible && !document.hidden;
      if (sheet && node) node.dataset.playing = String(active);
      else setNearby(active);
    }
    const stop = "IntersectionObserver" in window ? observe(node, sheet ? "0px" : "180px 0px", next => { visible = next; update(); }) : undefined;
    document.addEventListener("visibilitychange", update);
    update();
    return () => { stop?.(); document.removeEventListener("visibilitychange", update); };
  }, [sheet]);

  const artwork = sheet
    ? <span className="pokemon-sheet" data-paused={isPaused || undefined} style={{ backgroundImage: `url("${src}")` }} />
    : <picture>
        {still && <source media="(prefers-reduced-motion: reduce)" srcSet={still} />}
        {/* These local originals must retain their native GIF playback. */}
        <img src={still && (isPaused || !nearby) ? still : src} alt="" loading="lazy" decoding="async" />
      </picture>;
  return <span ref={target} className={["pokemon-sprite", className].filter(Boolean).join(" ")} aria-hidden="true">
    {tooltip ? <Tooltip label={name} prefix={`#${number} · `}>{artwork}</Tooltip> : artwork}
  </span>;
}
