"use client";

import {createContext,lazy,Suspense,useCallback,useLayoutEffect,useContext,useEffect,useRef,useState,useSyncExternalStore,type ReactNode} from "react";
import {createPortal} from "react-dom";
import {VolumeX} from "lucide-react";
import {Tooltip} from "../tooltip";
import {Radio} from "./engine";
import {tracks} from "./tracks";
import "./radio.css";

const Context=createContext<Radio|null>(null);
const Panel=lazy(()=>import("./panel"));

export function RadioProvider({children}:{children:ReactNode}){
  const [radio]=useState(()=>new Radio());
  const element=useRef<HTMLAudioElement>(null);
  useLayoutEffect(()=>radio.mount(element.current!),[radio]);
  return <Context.Provider value={radio}>
    <audio ref={element} preload="none" hidden/>
    {children}
  </Context.Provider>;
}

export function useRadio(){
  const radio=useContext(Context)!;
  const state=useSyncExternalStore(radio.subscribe,radio.snapshot,radio.server);
  return {radio,state,track:tracks.find(t=>t.id===state.id)!};
}

export function Meter({active}:{active:boolean}){
  const bars=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const node=bars.current;
    if(!node||!active||!window.IntersectionObserver) return;
    const observer=new IntersectionObserver(([entry])=>node.toggleAttribute("data-visible",entry.isIntersecting));
    observer.observe(node);
    return ()=>{observer.disconnect();node.removeAttribute("data-visible");};
  },[active]);
  return <span className="fm-meter" ref={bars} aria-hidden="true"><i/><i/><i/><i/></span>;
}

const discoveryKey="mayulabs-mayufm-discovered-v1";
let openedHere=false;

export function PlayerTrigger({home,onOpen}:{home:boolean;onOpen:()=>void}){
  const [known,setKnown]=useState<boolean|null>(null);
  useEffect(()=>{
    if(!home) return;
    let stored=false;
    try {stored=localStorage.getItem(discoveryKey)==="true";} catch { /* Use this tab's memory. */ }
    queueMicrotask(()=>setKnown(openedHere||stored));
  },[home]);
  const {state,track}=useRadio();
  const [anchor,setAnchor]=useState<HTMLButtonElement|null>(null);
  const [closing,setClosing]=useState(false);
  const playing=state.status==="playing";
  const label=playing?track.title+" · "+track.region:"Open MayuFM";
  const close=useCallback(()=>setClosing(true),[]);
  useEffect(()=>{
    if(!closing) return;
    const timer=setTimeout(()=>{
      setAnchor(null);
      setClosing(false);
    },matchMedia("(prefers-reduced-motion:reduce)").matches?0:140);
    return ()=>clearTimeout(timer);
  },[closing]);
  return <>
    <Tooltip label={label}>
      <button className="round audio" aria-label={anchor?"Close MayuFM":label}
        aria-expanded={!!anchor} aria-haspopup="dialog" data-companion-ignore=""
        onClick={event=>{
          if(anchor) return close();
          openedHere=true;
          setKnown(true);
          try {localStorage.setItem(discoveryKey,"true");} catch { /* Keep the in-memory preference. */ }
          onOpen();
          setAnchor(event.currentTarget);
        }}>
        {playing?<Meter active/>:<VolumeX size={19}/>}
      </button>
    </Tooltip>
    {home&&<span aria-hidden="true" className="fm-note"
      data-note={known===null?"pending":known||playing||anchor?"hidden":"show"}>
      psst... turn the sound on
      <svg viewBox="0 0 92 54" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M86 40C62 57 23 50 5 5M6 19 4 4 18 10"/>
      </svg>
    </span>}
    {anchor && createPortal(<Suspense fallback={null}>
      <Panel anchor={anchor} close={close} closing={closing}/>
    </Suspense>,document.body)}
  </>;
}
