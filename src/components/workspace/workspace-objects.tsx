"use client";

import Link from "next/link";
import {MapPin} from "lucide-react";
import {useEffect,useLayoutEffect,useRef,useState,type MouseEvent,type CSSProperties} from "react";
import {createPortal} from "react-dom";
import {MumbaiClock} from "../mumbai-clock";
import {TooltipBubble} from "../tooltip";
import {percentX,percentY,scene} from "./config";
import {spots,preferences as prefs,cups,extras,tales,treasure,type Spot} from "./hotspots";
import "./objects.css";

type Panel={kind:"tip"|"hat"|"photo"|"coffee"; target:HTMLElement; text:string; serial?:number; immediate?:boolean};
type Props={on:boolean;lampAvailable:boolean;toggle:()=>void;prepare:()=>void;paused:boolean};
const {keys}=prefs;
const cropAnchor = .45;

function intersect(a:DOMRect,b:DOMRect){
  return {
    left:Math.max(a.left,b.left), right:Math.min(a.right,b.right),
    top:Math.max(a.top,b.top), bottom:Math.min(a.bottom,b.bottom),
  };
}

function readCount(key:string){
  try {
    const n=Number(sessionStorage.getItem(key));
    return Number.isSafeInteger(n) && n>0 ? n : 0;
  } catch {return 0;}
}

function nextMessage(key:string,sequence:string[],random:string[],count:number,previous:string){
  let last=previous;
  try {last=sessionStorage.getItem(key+"-last") || last;} catch { /* In-memory fallback. */ }
  const choices=random.filter(text=>text!==last);
  const message=key===keys.hat && count===prefs.treasureAt ? treasure :
    sequence[count-1] ?? choices[Math.floor(Math.random()*choices.length)];
  try {
    sessionStorage.setItem(key,String(count));
    sessionStorage.setItem(key+"-last",message);
  } catch { /* The mounted workspace retains its own count. */ }
  return message;
}

// A single portal escapes the artwork crop. Measure only when disclosure changes.
function Disclosure({panel,duration}:{panel:Panel;duration:number}){
  const ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=ref.current!;
    const frame=panel.target.closest(".workspace")!;
    const rect=intersect(panel.target.getBoundingClientRect(),frame.getBoundingClientRect());
    const {offsetHeight:h,offsetWidth:w}=el;
    const x=(rect.left+rect.right-w)/2;
    const below=rect.bottom+9;
    const y=rect.top>h+17 ? rect.top-h-9 : below;
    el.style.left=Math.max(8,Math.min(document.documentElement.clientWidth-w-8,x))+"px";
    el.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+"px";
  },[panel]);
  const {kind,text}=panel;
  return createPortal(<div ref={ref} style={{"--sip-duration":duration+"ms",
      animationDelay:kind==="tip" && !panel.immediate?prefs.hoverDelay+"ms":undefined} as CSSProperties} data-companion-ignore="" className={"desk-panel desk-"+kind}
    id="workspace-disclosure" role={kind==="hat" || kind==="photo"?"status":undefined}>
    {kind==="tip" ? <TooltipBubble data-open="true">{text}</TooltipBubble> :
      kind==="photo" ? <>
        <strong><MapPin size={14} aria-hidden="true"/> Mumbai, India</strong>
        Somewhere between local trains, monsoons and midnight deployments.
        <MumbaiClock/>
      </> : text}
  </div>,document.body);
}

function WorkspaceHotspot({spot,expanded,pressed,activate}:{
  spot:Spot;expanded:boolean;pressed:boolean;activate:(event:MouseEvent<HTMLElement>,spot:Spot)=>void;
}){
  const [x,y,w,h]=spot.box;
  const common={
    "data-spot":spot.id,"data-companion-ignore":"","aria-label":spot.label,
    className:"desk-object desk-"+spot.id+"-target",
    style:{left:percentX(x+w/2),top:percentY(y+h/2),width:percentX(w),height:percentY(h),
      "--shape":spot.shape} as CSSProperties,
    onClick:(event:MouseEvent<HTMLElement>)=>activate(event,spot),
  };
  if(spot.type==="route") return <Link {...common} href={spot.href}/>;
  if(spot.type==="scroll") return <a {...common} href={spot.href}/>;
  return <button {...common} type="button" aria-pressed={spot.type==="lamp"?pressed:undefined}
    aria-expanded={spot.type==="photo" || spot.type==="hat"?expanded:undefined}
    aria-controls={expanded?"workspace-disclosure":undefined}/>;
}

export function WorkspaceObjects({on,lampAvailable,prepare,toggle,paused}:Props){
  const [panel,setPanel]=useState<Panel|null>(null);
  const [discovered,setDiscovered]=useState(()=>{
    try {return localStorage.getItem(keys.discovered)==="true";} catch {return false;}
  });
  const objects=useRef<HTMLDivElement>(null);
  const [hidden,setHidden]=useState<ReadonlySet<string>>(()=>new Set());
  const session=useRef({coffee:0,hat:0,coffeeLast:"",hatLast:""});

  useLayoutEffect(()=>{
    const plane=objects.current?.parentElement;
    const frame=plane?.parentElement;
    if(!plane || !frame) return;
    const surface=plane, clip=frame;
    function measure(){
      const sx=surface.offsetWidth/scene.width, sy=surface.offsetHeight/scene.height;
      const x1=(surface.offsetWidth-clip.clientWidth)*cropAnchor;
      const y1=(surface.offsetHeight-clip.clientHeight)*.5;
      const x2=x1+clip.clientWidth, y2=y1+clip.clientHeight;
      const next=new Set(spots.filter(({box:[x,y,w,h]})=>
        Math.min((x+w)*sx,x2)-Math.max(x*sx,x1)<1 ||
        Math.min((y+h)*sy,y2)-Math.max(y*sy,y1)<1).map(({id})=>id));
      setHidden(current=>next.size===current.size && [...next].every(id=>current.has(id))?current:next);
    }
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(surface);
    observer.observe(clip);
    return ()=>observer.disconnect();
  },[]);
  const active=panel?.kind;
  const duration=(panel?.text.length??0)>22?prefs.longSipDuration:prefs.sipDuration;

  function clearTip(){
    setPanel(old=>old?.kind==="tip"?null:old);
  }
  function hint(target:HTMLElement,keyboard=false){
    const spot=spots.find(item=>item.id===target.dataset.spot);
    if(!spot) return;
    if(spot.type==="lamp") prepare();
    if(active && active!=="tip") return;
    const text=spot.type==="lamp" && !on?"Turn on lamp":spot.tip;
    setPanel({kind:"tip",target,text,immediate:keyboard});
  }

  useEffect(()=>{
    if(!panel) return;
    const abort=new AbortController();
    const options={signal:abort.signal};
    function close(){setPanel(null);}
    function outside(e:Event){
      if(e.target instanceof Element && !e.target.closest(".desk-panel,[data-spot]")) close();
    }
    document.addEventListener("pointerdown",outside,options);
    document.addEventListener("focusin",outside,options);
    document.addEventListener("keydown",e=>{if(e.key==="Escape") close();},options);
    window.addEventListener("resize",close,options);
    window.addEventListener("scroll",close,{...options,passive:true,capture:true});
    window.visualViewport?.addEventListener("resize",close,options);
    const timeout=panel.kind==="coffee"?window.setTimeout(close,duration):undefined;
    return ()=>{abort.abort();clearTimeout(timeout);};
  },[panel,duration]);


  function activate(e:MouseEvent<HTMLElement>,spot:Spot){
    const target=e.currentTarget;
    setPanel(null);
    if(!discovered){
      setDiscovered(true);
      try {localStorage.setItem(keys.discovered,"true");} catch { /* Session only. */ }
    }
    const kind=spot.type;
    if(kind==="replay"){
      clearTip();
      target.focus({preventScroll:true});
      window.dispatchEvent(new Event("mayulabs:replay"));
      return;
    }
    if(kind==="route") return;
    if(kind==="scroll"){
      if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const section=document.querySelector<HTMLElement>(spot.href);
      if(!section) return;
      e.preventDefault();
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({block:"start",behavior:reduced?"instant":"smooth"});
      if(location.hash!==spot.href) history.pushState(history.state,"",spot.href);
      if(!section.hasAttribute("tabindex")){
        section.tabIndex=-1;
        section.addEventListener("blur",()=>section.removeAttribute("tabindex"),{once:true});
      }
      section.focus({preventScroll:true});
      return;
    }
    if(kind==="lamp") return toggle();
    if(kind===active && kind!=="coffee") return;
    if(kind==="photo") return setPanel({kind,target,text:"Mumbai, India"});
    const state=session.current;
    const serial=(state[kind] || readCount(keys[kind]))+1;
    state[kind]=serial;
    const last=kind==="coffee"?"coffeeLast":"hatLast";
    const text=nextMessage(keys[kind],kind==="coffee"?cups:[],kind==="coffee"?extras:tales,serial,state[last]);
    state[last]=text;
    setPanel({kind,target,text,serial});
  }

  return <div ref={objects} className="desk-objects" data-discover={prefs.hint && !discovered}
    onPointerOver={e=>{if(e.pointerType==="mouse" && matchMedia("(any-hover:hover)").matches) hint(e.target as HTMLElement);}}
    onPointerOut={clearTip}
    onFocus={e=>{if(e.target.matches(":focus-visible")) hint(e.target,true);}}
    onBlur={clearTip}>
    {spots.map(spot=>spot.enabled && !hidden.has(spot.id) && (spot.type!=="lamp" || lampAvailable) &&
      <WorkspaceHotspot key={spot.id} spot={spot} activate={activate} pressed={on}
        expanded={(active==="photo" || active==="hat") && active===spot.type}/>)}
    <span className="sr-only" aria-live="polite" aria-atomic="true">
      {panel?.kind==="coffee" && "Cup "+panel.serial+". "+panel.text}
    </span>
    {panel && <Disclosure key={panel.kind+panel.target.dataset.spot+panel.serial} panel={panel} duration={duration}/>}
    {panel?.kind==="coffee" && scene.enabled.steam && !paused &&
      <svg key={panel.serial} className="sip-steam" aria-hidden="true" viewBox={`0 0 ${scene.width} ${scene.height}`}>
        <g className="coffee-steam" transform={`translate(${scene.mug.join(" ")})`}>
          <path d="M0 0 C-32 -38 34 -65 2 -122"/>
        </g>
      </svg>}
  </div>;
}
