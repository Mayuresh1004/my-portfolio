"use client";
import {useEffect,useRef,useState} from "react";
import {Check, Copy, Link2, ChevronDown} from "lucide-react";

export type Heading = {id:string; title:string; level:number};

export function CopyButton({url}:{url?:string}) {
  const [status,setStatus] = useState("");
  const timer = useRef<number>(0);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const label = url ? "Copy article link" : "Copy code";
  return <button type="button" aria-label={label} title={label} onClick={async e=>{
    const value = url ?? e.currentTarget.closest(".code-block")?.querySelector("code")?.textContent;
    try {
      await navigator.clipboard.writeText(value ?? "");
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>setStatus(""),2000);
  }}>
    {status==="Copied" ? <Check size={16}/> : url ? <Link2 size={17}/> : <Copy size={15}/>}
    <span aria-live="polite">{status || (url ? "" : "Copy")}</span>
  </button>;
}

export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const content = document.getElementById("article-body")!;
    let frame=0;
    function update() {
      frame=0;
      const {top,height,bottom} = content.getBoundingClientRect();
      const progress = bottom<=innerHeight ? 1 : Math.max(0,-top/Math.max(1,height-innerHeight));
      if(ref.current) ref.current.style.transform="scaleX("+progress+")";
    }
    function schedule() { if(!frame) frame=requestAnimationFrame(update); }
    const observer = new ResizeObserver(schedule);
    observer.observe(content);
    observer.observe(document.body);
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    schedule();
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
    };
  },[]);
  return <div ref={ref} className="reading-progress" aria-hidden="true"/>;
}

export function Contents({headings}:{headings:Heading[]}) {
  const [active,setActive] = useState(headings[0].id);
  useEffect(()=>{
    const nodes = headings.map(h=>document.getElementById(h.id)).filter(n=>n!==null);
    function sync(){
      const current=nodes.filter(n=>n.getBoundingClientRect().top<=innerHeight*.28).pop();
      setActive((current ?? nodes[0])?.id);
    }
    let observer:IntersectionObserver;
    function observe(){
      observer?.disconnect();
      observer=new IntersectionObserver(sync,{rootMargin:"0px 0px -"+Math.round(innerHeight*.72)+"px 0px"});
      nodes.forEach(n=>observer.observe(n));
      sync();
    }
    observe();
    window.addEventListener("resize",observe);
    window.addEventListener("hashchange",sync);
    return ()=>{observer.disconnect();window.removeEventListener("resize",observe);window.removeEventListener("hashchange",sync);};
  },[headings]);
  const links=<ol>{headings.map(h=><li key={h.id} data-depth={h.level}>
    <a href={"#"+h.id} aria-current={active===h.id?"location":undefined}>{h.title}</a>
  </li>)}</ol>;
  return <aside className="article-toc" aria-label="Table of contents">
    <details><summary>On this page <ChevronDown size={15}/></summary>{links}</details>
    <div><strong>On this page</strong>{links}</div>
  </aside>;
}
