"use client";

import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {Tooltip} from "../tooltip";
import {available} from "./player";
import "./companion.css";

const key="mayulabs-companion-enabled";
const media="(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)";

export function Companion({path}:{path:string}) {
  if (!available || !["/","/projects","/writings","/trainerbook"].includes(path)) return null;
  return <Control/>;
}

function Control() {
  const [supported,setSupported]=useState(false);
  const [enabled,setEnabled]=useState(true);
  const [stay,setStay]=useState(false);
  const [failed,setFailed]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const active=supported && enabled && !failed;
  useEffect(()=>{
    const query=matchMedia(media);
    function update(){
      setSupported(query.matches);
      setStay(false);
      try {setEnabled(localStorage.getItem(key)!=="false");} catch {/* session only */}
    }
    update();
    query.addEventListener("change",update);
    return ()=>query.removeEventListener("change",update);
  },[]);
  useEffect(()=>{
    if (!active) return;
    let disposed=false;
    let cleanup:(()=>void)|undefined;
    import("./controller").then(({startCompanion})=>{
      if (!disposed && root.current) cleanup=startCompanion(root.current,setStay,()=>setFailed(true));
    }).catch(()=>{if (!disposed) setFailed(true);});
    return ()=>{disposed=true;cleanup?.();};
  },[active]);

  const label=!enabled ? "Enable companion" : stay ?
    "Companion sleeping\nDouble-click empty space to recall." :
    "Companion enabled\nDouble-click empty space to make it stay.";
  return <span className="pet-slot" hidden={failed}>
    <Tooltip label={label}>
      <button className="round pet-switch" type="button" aria-label={"Cursor companion. "+label}
        aria-pressed={enabled} disabled={!supported}
        onClick={()=>{
          setStay(false);
          setEnabled(!enabled);
          try {localStorage.setItem(key,String(!enabled));} catch {/* session only */}
        }}>
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <path fill="#dddde5" d="M1 6h14v5h-2v2h-2v2H5v-2H3v-2H1z"/>
          <path fill="currentColor" d="M1 8V5h2V3h2V1h6v2h2v2h2v3z"/>
          <path fill="#141417" d="M1 7h4V5h6v2h4v2h-4v2H5V9H1z"/>
          <path fill="white" d="M7 7h2v2H7zM4 4h2v1H4z"/>
        </svg>
      </button>
    </Tooltip>
    {active && createPortal(<div className="cursor-pet" ref={root} aria-hidden="true"><i/></div>,document.body)}
  </span>;
}
