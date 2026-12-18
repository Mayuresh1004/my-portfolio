"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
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

let observer: IntersectionObserver | undefined;
const observed = new Map<HTMLElement, (visible: boolean) => void>();
function observe(node: HTMLElement, onChange: (visible: boolean) => void) {
  observer ??= new IntersectionObserver(entries => {
    for (const entry of entries) observed.get(entry.target as HTMLElement)?.(entry.isIntersecting);
  });
  observed.set(node, onChange);
  observer.observe(node);
  return () => {
    observer?.unobserve(node);
    observed.delete(node);
    if (!observed.size) { observer?.disconnect(); observer = undefined; }
  };
}

type SpriteProps = {
  name: string; number: string; src: string; still?: string;
  eager?: boolean; sheet?: boolean; className?: string; tooltip?: boolean;
};

export function PokemonSprite({ name, number, src, still, eager, sheet, className, tooltip = true }: SpriteProps) {
  const isPaused = useSyncExternalStore(subscribe, readPause, initialPause);
  const target = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = target.current;
    if (!sheet || !node) return;
    let visible = !("IntersectionObserver" in window);
    function update() {
      if (node) node.dataset.playing = String(visible && !document.hidden);
    }
    const stop = "IntersectionObserver" in window ? observe(node, next => { visible = next; update(); }) : undefined;
    document.addEventListener("visibilitychange", update);
    update();
    return () => { stop?.(); document.removeEventListener("visibilitychange", update); };
  }, [sheet]);

  const artwork = sheet
    ? <span className="pokemon-sheet" data-paused={isPaused || undefined} style={{ backgroundImage: `url("${src}")` }} ref={target} />
    : <picture>
        {still && <source media="(prefers-reduced-motion: reduce)" srcSet={still} />}
        {/* These local originals must retain their native GIF playback. */}
        <img src={isPaused && still ? still : src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
      </picture>;
  return <span className={["pokemon-sprite", className].filter(Boolean).join(" ")} aria-hidden="true">
    {tooltip ? <Tooltip label={name} prefix={`#${number} · `}>{artwork}</Tooltip> : artwork}
  </span>;
}
