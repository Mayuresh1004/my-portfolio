"use client";

import {useRef} from "react";

export function Tooltip({label, children}: {label:string; children:React.ReactNode}) {
  const tip = useRef<HTMLSpanElement>(null);

  function show() {
    const node = tip.current;
    if (!node) return;
    const box = node.parentElement!.getBoundingClientRect();
    const half = node.offsetWidth / 2 + 8;
    const center = Math.max(half, Math.min(innerWidth-half, box.left+box.width/2));
    node.style.left = (center-box.left)+"px";
    node.dataset.below = String(box.top < 44);
    node.dataset.open = "true";
    document.addEventListener("keydown", dismiss);
  }
  function hide() {
    if (tip.current) tip.current.dataset.open = "false";
    document.removeEventListener("keydown", dismiss);
  }
  function dismiss(e:KeyboardEvent) {
    if (e.key === "Escape") hide();
  }
  return <span className="hint" onFocus={show} onBlur={hide}
    onPointerEnter={e=>{if(e.pointerType==="mouse") show()}}
    onPointerLeave={hide}>
    {children}
    <span className="tip" aria-hidden="true" ref={tip}>{label}</span>
  </span>;
}
