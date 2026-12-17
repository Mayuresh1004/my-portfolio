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

export function PlayerTrigger({onOpen}:{onOpen:()=>void}){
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
          onOpen();
          setAnchor(event.currentTarget);
        }}>
        {playing?<Meter active/>:<VolumeX size={19}/>}
      </button>
    </Tooltip>
    {anchor && createPortal(<Suspense fallback={null}>
      <Panel anchor={anchor} close={close} closing={closing}/>
    </Suspense>,document.body)}
  </>;
}
