"use client";

import {prepareWorkspace} from "./workspace/prepare";
import {Moon, Sun} from "lucide-react";
import {useEffect, useSyncExternalStore} from "react";
import {readPause} from "./pokemon-sprite";
import {Tooltip} from "./tooltip";

const storageKey = "mayulabs-theme";
const changeEvent = "mayulabs:theme";
const isLight = () => document.documentElement.dataset.theme === "light";
const serverSnapshot = () => false;

function subscribe(update: () => void) {
  window.addEventListener(changeEvent, update);
  return () => window.removeEventListener(changeEvent, update);
}

function apply(light: boolean) {
  const root = document.documentElement;
  const theme = light ? "light" : "dark";
  root.dataset.theme = theme;
  try { localStorage.setItem(storageKey, theme); } catch { /* Keep this tab usable. */ }
  window.dispatchEvent(new Event(changeEvent));
}

// Only one snapshot pair can own the root at a time, including across routes.
let active: {stop: () => void} | undefined;
let pending:boolean | undefined;
let revision=0;
function warm() {
  if (pending===undefined) void prepareWorkspace(!isLight(),true);
}

async function toggle(button: HTMLButtonElement) {
  const request=++revision;
  active?.stop();
  const light=!(pending ?? isLight());
  pending=undefined;
  if(light===isLight()) return;
  const ready=prepareWorkspace(light);
  if(ready){
    pending=light;
    let timer=0;
    const decoded=await Promise.race([ready,new Promise<boolean>(resolve=>{
      timer=window.setTimeout(()=>resolve(false),450);
    })]);
    clearTimeout(timer);
    if(request!==revision) return;
    pending=undefined;
    if(!decoded){
      apply(light);
      return;
    }
  }
  reveal(button,light);
}

function reveal(button: HTMLButtonElement,light:boolean) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if(light===isLight()) return;
  if (readPause() || motion.matches || document.hidden || !document.startViewTransition) {
    apply(light);
    return;
  }

  const root = document.documentElement;
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty("--theme-origin", x + "px " + y + "px");
  root.style.setProperty("--theme-radius", radius + 2 + "px");
  root.dataset.revealing = "";

  let transition: ViewTransition | undefined;
  let committed = false;
  const job = {stop};
  active = job;
  function commit() {
    if (active !== job || committed) return;
    committed = true;
    apply(light);
  }
  function finish() {
    if (active !== job) return;
    commit();
    active = undefined;
    delete root.dataset.revealing;
    root.style.removeProperty("--theme-origin");
    root.style.removeProperty("--theme-radius");
    window.removeEventListener("resize", stop);
    window.removeEventListener("pagehide", stop);
    document.removeEventListener("visibilitychange", stop);
    motion.removeEventListener("change", stop);
  }
  function stop() {
    if (active !== job) return;
    transition?.skipTransition();
    finish();
  }
  try {
    transition = document.startViewTransition(commit);
    transition.ready.catch(finish);
    transition.updateCallbackDone.catch(finish);
    transition.finished.then(finish, finish);
    window.addEventListener("resize", stop);
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", stop);
    motion.addEventListener("change", stop);
  } catch { finish(); }
}

export function ThemeToggle() {
  const light = useSyncExternalStore(subscribe, isLight, serverSnapshot);
  useEffect(() => () => { revision++; pending=undefined; active?.stop(); }, []);
  const label = light ? "Switch to dark mode" : "Switch to light mode";
  return <Tooltip label={label}>
    <button className="round theme-toggle" type="button" aria-label={label}
      onPointerEnter={warm} onFocus={warm} onPointerDown={warm}
      onClick={event => toggle(event.currentTarget)}>
      <span aria-hidden="true"><Sun size={19}/><Moon size={19}/></span>
    </button>
  </Tooltip>;
}
