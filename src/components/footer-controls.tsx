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
      if(navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        // Keep the legacy fallback inside the original user activation.
        const previous=document.activeElement;
        const field=document.createElement("textarea");
        field.value=email;
        field.readOnly=true;
        field.style.cssText="position:fixed;top:0;left:-10000px;opacity:0";
        document.body.append(field);
        try {
          field.select();
          if(!document.execCommand("copy")) feedback="Couldn’t copy email.";
        } finally {
          field.remove();
          if(previous instanceof HTMLElement) previous.focus({preventScroll:true});
        }
      }
    } catch {
      feedback = "Couldn’t copy email.";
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

export function SkipToContent(){
  return <a className="skip-main" href="#main-content" onClick={event=>{
    const main=document.getElementById("main-content");
    if(!main||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey) return;
    event.preventDefault();
    main.focus({preventScroll:true});
    main.scrollIntoView({block:"start"});
  }}>Skip to content</a>;
}
