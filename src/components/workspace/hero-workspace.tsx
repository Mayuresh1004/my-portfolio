"use client";

import Image from "next/image";
import {Pause, Play} from "lucide-react";
import {useEffect,useLayoutEffect,useSyncExternalStore,useRef,useState} from "react";
import {site} from "@/config/site";
import {flushSync} from "react-dom";
import {currentTheme,lamp,loadArt,migrateLamp,saveLamp} from "./artwork";
import {registerWorkspace} from "./prepare";
import {WorkspaceObjects} from "./workspace-objects";
import {sizes,art,scene,percentX,percentY,lightingMask} from "./config";
import {rainController} from "./rain";
import "./workspace.css";

const {enabled,rain,mug,lights,caret}=scene;

function Ambience({paused}:{paused:boolean}) {
  const host=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const node=host.current!;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const device=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
    if (paused || (device.deviceMemory??8)<=1 || device.connection?.saveData) return;
    let visible=false;
    let controller:ReturnType<typeof rainController>;
    function sync(){
      const active=visible && !document.documentElement.hasAttribute("data-identifying") && !document.hidden && !reduced.matches;
      node.toggleAttribute("data-playing",active);
      if (active && canvas.current) controller??=rainController(canvas.current);
      controller?.setActive(active);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    observer.observe(node);
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("mayulabs:intro",sync);
    reduced.addEventListener("change",sync);
    return ()=>{
      observer.disconnect();
      controller?.dispose();
      document.removeEventListener("visibilitychange",sync);
      window.removeEventListener("mayulabs:intro",sync);
      reduced.removeEventListener("change",sync);
      node.removeAttribute("data-playing");
    };
  },[paused]);
  return <div ref={host} className="ambience" aria-hidden="true">
    {enabled.rain && <canvas ref={canvas} style={{left:percentX(rain.x),top:percentY(rain.y),
      width:percentX(rain.width),height:percentY(rain.height)}}/>}
    <svg viewBox={`0 0 ${scene.width} ${scene.height}`}>
      {enabled.caret && <rect className="terminal-caret" x={caret[0]} y={caret[1]} width="4" height="8" fill="#c1e6e2"/>}
      {enabled.leds && lights.map(([x,y,color,duration],i)=>
        <circle key={x} className="rack-led" cx={x} cy={y} r="4" fill={color}
          style={{animationDuration:duration+"s",animationDelay:-i*1.7+"s"}}/>)}
      {enabled.steam && <g transform={`translate(${mug[0]} ${mug[1]})`} className="coffee-steam">
        <path d="M-10 0 C-34 -30 14 -39 -9 -78"/>
        <path d="M8 0 C32 -29 -13 -51 12 -91"/>
      </g>}
    </svg>
  </div>;
}

const subscribe=()=>()=>{};

export function HeroWorkspace(){
  const hydrated=useSyncExternalStore(subscribe,()=>true,()=>false);
  return <div className="workspace-shell">
    <div className="scene workspace relative overflow-hidden rounded-[10px]">
    {hydrated ? <Lighting/> : <noscript>
      <Image src={site.banner} alt={site.alt} fill sizes={sizes} className="object-cover"/>
    </noscript>}
    </div>
    <div className="desk-hint" aria-hidden="true">psst... try clicking around
      <svg viewBox="0 0 104 38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M99 3Q74 44 5 22M16 16L4 22L13 31"/>
      </svg>
    </div>
  </div>;
}

function Lighting() {
  const surface=useRef<HTMLDivElement>(null);
  const [theme,setTheme]=useState(currentTheme);
  const [base,setBase]=useState(()=>lamp(theme));
  const [on,setOn]=useState(base);
  const [request,setRequest]=useState(false);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [paused,setPaused]=useState(false);

  useLayoutEffect(()=>{
    migrateLamp();
    const host=surface.current!;
    let staged:ReturnType<typeof loadArt>|undefined;
    let revision=0;
    function prepare(light:boolean,intent:boolean){
      const target=light?"light":"dark";
      const value=lamp(target);
      const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
      if(intent && (connection?.saveData || /2g/.test(connection?.effectiveType??""))) return;
      if(staged?.theme!==target || staged.on!==value)
        staged=loadArt(target,value,intent?"low":"high");
      if(!intent) staged.image.fetchPriority="high";
      return staged.ready;
    }
    async function show(initial=false){
      const id=++revision;
      const target=currentTheme();
      const value=lamp(target);
      let next=staged?.theme===target && staged.on===value?staged:loadArt(target,value,"high");
      staged=undefined;
      let ok=next.decoded || await next.ready;
      if(id!==revision) return;
      if(!ok){
        next=loadArt(target,!value,"high");
        ok=await next.ready;
        if(id!==revision) return;
        if(!ok && !host.firstChild){
          next=loadArt(target,value,"high",true);
          if(!await next.ready || id!==revision) return;
        }
      }
      if(ok || !host.firstChild) host.replaceChildren(next.image);
      if(initial && ok && next.on===value) return;
      flushSync(()=>{
        setTheme(target);setBase(next.on);setOn(next.on);
        setRequest(false);setReady(false);setFailed(!ok || next.on!==value);
      });
    }
    const change=()=>{void show();};
    const unregister=registerWorkspace(prepare);
    window.addEventListener("mayulabs:theme",change);
    void show(true);
    return ()=>{
      revision++;
      unregister();
      window.removeEventListener("mayulabs:theme",change);
    };
  },[]);

  const alternate=ready && base!==on;
  function toggle(){
    if(theme!==currentTheme()) return;
    setRequest(true);
    setOn(!on);
    saveLamp(theme,!on);
  }
  const PauseIcon=paused?Play:Pause;
  return <>
    <div className="workspace-plane" data-warm={alternate?!base:base} data-scene={theme}>
      <div ref={surface} className="workspace-art" role="img" aria-label="A developer’s desk overlooking Mumbai and the Bandra-Worli Sea Link."/>
      {request && !failed && <Image key={theme} src={art(theme,!base)} alt="" fill sizes={sizes}
        className="workspace-light" style={{opacity:alternate?1:0,maskImage:lightingMask}}
        loading="eager" fetchPriority="low" onLoad={()=>setReady(true)}
        onError={()=>{
          if(theme!==currentTheme()) return;
          setFailed(true);setReady(false);setOn(base);
          saveLamp(theme,base);
        }}/>}
      <Ambience paused={paused}/>
      <WorkspaceObjects on={on} lampAvailable={!failed} toggle={toggle}
        prepare={()=>setRequest(true)} paused={paused}/>
    </div>
    <button type="button" className="workspace-pause" aria-label={paused?"Play workspace animations":"Pause workspace animations"}
      onClick={()=>setPaused(value=>!value)}><PauseIcon size={14} aria-hidden="true"/></button>
  </>;
}
