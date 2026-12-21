"use client";

import { ArrowUp, Check, Mail } from "lucide-react";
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

  return <Tooltip label="Copy email" feedback={message}>
    <button className="social-action copy-email" type="button" aria-label="Copy email address"
      data-copied={message === "Copied!"} onClick={copy}>
      {hero ? <Mail size={19} aria-hidden="true"/> : (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285f4" d="M2 21h3V10L0 6.25V19a2 2 0 0 0 2 2Z"/>
          <path fill="#34a853" d="M19 21h3a2 2 0 0 0 2-2V6.25L19 10Z"/>
          <path fill="#fbbc04" d="M19 10V3.5l1-.75A2.5 2.5 0 0 1 24 4.75v1.5Z"/>
          <path fill="#ea4335" d="M5 3.5 12 8.75 19 3.5V10l-7 5.25L5 10Z"/>
          <path fill="#c5221f" d="M0 6.25v-1.5a2.5 2.5 0 0 1 4-2l1 .75V10Z"/>
        </svg>
      )}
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
