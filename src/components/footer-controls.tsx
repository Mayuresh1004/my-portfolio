"use client";

import { ArrowUp, Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Tooltip } from "./tooltip";

export function CopyEmailButton({email,hero=false}: {email:string; hero?:boolean}) {
  const [message,setMessage] = useState("");
  const timer = useRef<number>(0);
  const attempt = useRef(0);
  useEffect(()=>()=>{attempt.current++; window.clearTimeout(timer.current);},[]);

  async function copy() {
    const id = ++attempt.current;
    window.clearTimeout(timer.current);
    let feedback = "Copied!";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      feedback = "Copy failed";
    }
    if (attempt.current !== id) return;
    setMessage(feedback);
    timer.current = window.setTimeout(()=>setMessage(""),2000);
  }

  const Icon = hero ? Mail : Copy;
  return <Tooltip label="Copy email" feedback={message}>
    <button className="social-action copy-email" type="button" aria-label="Copy email address"
      data-copied={message === "Copied!"} onClick={copy}>
      <Icon size={hero ? 19 : 16} aria-hidden="true"/>
      <Check size={18} aria-hidden="true"/>
    </button>
    <span className="sr-only" role="status">{message}</span>
  </Tooltip>;
}

export function BackToTop() {
  return (
    <a className="back-top" href="#top" onClick={event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.querySelector<HTMLElement>("header .brand")?.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:reduced ? "instant" : "smooth"});
    }}>
      Back to top <ArrowUp size={15} aria-hidden="true"/>
    </a>
  );
}
