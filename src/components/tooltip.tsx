"use client";

import {useLayoutEffect, useRef, useState, type ComponentPropsWithRef} from "react";

export function TooltipBubble(props:ComponentPropsWithRef<"span">) {
  return <span aria-hidden="true" {...props} className={("tip "+(props.className??"")).trim()}/>;
}

export function Tooltip({label, children, feedback="", prefix}: {
  label:string; children:React.ReactNode; feedback?:string; prefix?:string;
}) {
  const tip = useRef<HTMLSpanElement>(null);
  const [trigger,setTrigger] = useState<"hover"|"focus"|null>(null);
  const [dismissed,setDismissed] = useState(false);
  const open = !dismissed && Boolean(trigger || feedback);
  const text = feedback || label;

  useLayoutEffect(()=>{
    const node = tip.current;
    if (!open || !node) return;
    function position() {
      if (!node) return;
      const box = node.parentElement!.getBoundingClientRect();
      const half = node.offsetWidth / 2 + 8;
      const center = Math.max(half,Math.min(document.documentElement.clientWidth-half,box.left+box.width/2));
      // top/left values are relative to the trigger, including when it scrolls.
      node.style.left = (center-box.left)+"px";
      node.dataset.below = String(box.top < node.offsetHeight + 12);
    }
    function dismiss(e:KeyboardEvent) {
      if (e.key==="Escape") setDismissed(true);
    }
    position();
    document.addEventListener("keydown",dismiss);
    window.addEventListener("resize",position);
    window.addEventListener("scroll",position,{passive:true,capture:true});
    return ()=>{
      document.removeEventListener("keydown",dismiss);
      window.removeEventListener("resize",position);
      window.removeEventListener("scroll",position,true);
    };
  },[open,text]);

  return <span className="hint" onFocus={e=>{
    if(e.target.matches(":focus-visible")) {setTrigger("focus");setDismissed(false);}
  }} onBlur={()=>setTrigger(null)}
    onPointerDown={()=>setDismissed(false)}
    onPointerEnter={e=>{
      if(e.pointerType==="mouse" && matchMedia("(hover:hover) and (pointer:fine)").matches) {
        setTrigger("hover");setDismissed(false);
      }
    }}
    onPointerLeave={()=>setTrigger(current=>current==="focus"?"focus":null)}>
    {children}
    <TooltipBubble ref={tip} data-open={open}
      data-immediate={Boolean(feedback) || trigger==="focus"}>{!feedback && prefix && <span className="tip-prefix">{prefix}</span>}{text}</TooltipBubble>
  </span>;
}
