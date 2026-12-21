"use client";

import {useEffect, useRef} from "react";
import {readPause, subscribe} from "./pokemon-sprite";

const phrases = [
  "full stack dev",
  "software engineer",
  "backend developer",
  "devops enthusiast",
  "exploring distributed systems",
  "aspiring pokémon master",
];

export function HeroRole({description}: {description: string}) {
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = text.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let index = 0;
    let length = phrases[0].length;
    let deleting = true;
    let timer: number | undefined;

    function tick() {
      length += deleting ? -1 : 1;
      node.textContent = phrases[index].slice(0, length);
      if (length === 0) {
        index = (index + 1) % phrases.length;
        deleting = false;
        timer = window.setTimeout(tick, 220);
      } else if (length === phrases[index].length) {
        deleting = true;
        timer = window.setTimeout(tick, 2700);
      } else {
        timer = window.setTimeout(tick, deleting ? 35 : 75);
      }
    }

    function sync() {
      window.clearTimeout(timer);
      const still = motion.matches || readPause();
      const running = !still && visible && !document.hidden &&
        !document.documentElement.hasAttribute("data-identifying");
      node.dataset.running = String(running);
      node.textContent = still ? description : phrases[index].slice(0, length);
      if (running) timer = window.setTimeout(tick, length === phrases[index].length ? 2700 : 100);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    const unsubscribe = subscribe(sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("mayulabs:intro", sync);
    sync();
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      unsubscribe();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("mayulabs:intro", sync);
    };
  }, [description]);

  return <p className="role">
    <span className="sr-only">{description}</span>
    <span aria-hidden="true" className="role-typed" ref={text}>{phrases[0]}</span>
  </p>;
}
