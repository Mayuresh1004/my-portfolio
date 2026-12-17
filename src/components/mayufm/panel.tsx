import {catalog} from "./engine";
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import {ChevronDown,ListMusic,Volume,Volume1,Volume2,Pause,Play,Repeat,Repeat1,
  Shuffle,SkipBack,SkipForward,VolumeX,X} from "lucide-react";
import {Tooltip} from "../tooltip";
import {tracks} from "./tracks";
import {Meter,useRadio} from "./radio";
import "./panel.css";

function time(seconds:number){
  if(!Number.isFinite(seconds)||seconds<0) return "–:––";
  return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
}
function fill(percent:number){return {"--fill":percent+"%"} as CSSProperties;}

function Progress(){
  const {radio,state}=useRadio();
  const audio=radio.audio;
  const [position,setPosition]=useState(()=>audio.currentTime);
  useEffect(()=>{
    const sync=()=>setPosition(audio.currentTime);
    audio.addEventListener("timeupdate",sync);
    return ()=>audio.removeEventListener("timeupdate",sync);
  },[audio]);
  const duration=state.durations[state.id];
  const valid=duration>0&&audio.readyState>0;
  const value=valid?Math.min(duration,position):0;
  return <div className="fm-progress">
    <input aria-label="Seek" type="range" min={0} max={duration||1} step=".1"
      disabled={!valid} value={value} aria-valuetext={time(value)}
      style={fill(valid?100*value/duration:0)}
      onChange={e=>setPosition(radio.seek(e.target.valueAsNumber))}
      onKeyDown={e=>{
        if(!["ArrowLeft","ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        setPosition(radio.seek(value+(e.key==="ArrowLeft"?-5:5)));
      }}/>
    <div><span>{time(value)}</span><span>{time(duration)}</span></div>
  </div>;
}

function Controls(){
  const {radio,state}=useRadio();
  const active=state.status==="playing"||state.status==="loading";
  const repeat="Repeat "+state.repeat;
  return <div className="fm-controls">
    <button aria-label="Shuffle" aria-pressed={state.shuffle} title="Shuffle" onClick={radio.shuffle}><Shuffle/></button>
    <button aria-label="Previous" title="Previous" onClick={radio.previous}><SkipBack fill="currentColor"/></button>
    <button disabled={state.unavailable.includes(state.id)} aria-label={active?"Pause":"Play"} className="fm-play" data-active={active} onClick={radio.toggle}>
      <Play fill="currentColor"/><Pause fill="currentColor"/>
    </button>
    <button aria-label="Next" title="Next" onClick={()=>radio.next()}><SkipForward fill="currentColor"/></button>
    <Tooltip label={repeat}><button aria-label={repeat} aria-pressed={state.repeat!=="off"} onClick={radio.repeat}>
      {state.repeat==="one"?<Repeat1/>:<Repeat/>}
    </button></Tooltip>
  </div>;
}

function VolumeControl(){
  const {radio,state}=useRadio();
  const volume=state.muted?0:state.volume;
  const Speaker=state.muted?VolumeX:volume<34?Volume:volume<67?Volume1:Volume2;
  return <div className="fm-channel">
    <button aria-label="Mute music" aria-pressed={state.muted} onClick={radio.mute}>
      <Speaker/>
    </button>
    <input aria-label="Music volume" type="range" value={volume} style={fill(volume)}
      aria-valuetext={volume+"%"} onChange={e=>radio.volume(e.target.valueAsNumber)}/>
  </div>;
}

function Playlist(){
  const [expanded,setExpanded]=useState(false);
  const {state,radio}=useRadio();
  const list=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!expanded) return;
    const node=list.current!;
    const panel=node.closest("dialog")!;
    const reveal=()=>{
      panel.scrollTop=panel.scrollHeight;
      const row=node.querySelector<HTMLElement>("[aria-current]");
      const viewport=node.firstElementChild!;
      if(row) viewport.scrollTop+=row.getBoundingClientRect().top-viewport.getBoundingClientRect().top
        -(viewport.clientHeight-row.offsetHeight)/2;
    };
    const observer=new ResizeObserver(reveal);
    observer.observe(node);
    return ()=>observer.disconnect();
  },[expanded]);
  return <>
    <button className="fm-expand" aria-expanded={expanded} aria-controls="fm-list" onClick={()=>setExpanded(!expanded)}>
      <ListMusic/>Playlist<ChevronDown/>
    </button>
    <div className="fm-list" id="fm-list" ref={list} inert={!expanded}>
      <div>{tracks.map((item,index)=>{
        const selected=item.id===state.id;
        const disabled=state.unavailable.includes(item.id);
        return <button key={item.id} aria-label={item.title+(disabled?", unavailable":"")} aria-current={selected?"true":undefined} onClick={()=>radio.select(item.id)}>
          <span>{String(index+1).padStart(2,"0")}</span>
          <span>{item.title}</span><small>{item.region}</small>
          {selected&&(state.status==="playing"?<Meter active={expanded}/>:<Pause aria-label="Paused" className="fm-paused"/>)}
          {disabled?<small title="Unavailable">N/A</small>:state.durations[item.id]&&<small>{time(state.durations[item.id])}</small>}
        </button>;
      })}</div>
    </div>
  </>;
}

function Artwork({id,src}:{id:string;src:string}){
  const frame=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const host=frame.current!;
    if(catalog.missingArt.includes(id)){host.replaceChildren();return;}
    const image=new Image();
    image.alt="";
    image.src=src;
    let disposed=false;
    let fade:Animation|undefined;
    image.decode().then(()=>{
      if(disposed) return;
      const previous=host.lastElementChild;
      host.append(image);
      if(!previous||matchMedia("(prefers-reduced-motion:reduce)").matches){
        previous?.remove();
        return;
      }
      fade=image.animate([{opacity:0},{opacity:1}],{duration:300,easing:"ease-out"});
      fade.onfinish=()=>previous.remove();
    }).catch(()=>{if(!disposed) host.replaceChildren();});
    return ()=>{
      disposed=true;
      fade?.cancel();
      if(host.childElementCount>1) host.firstElementChild?.remove();
    };
  },[id,src]);
  return <div ref={frame} className="fm-art" aria-hidden="true"/>;
}

export default function Panel({anchor,close,closing}:{anchor:HTMLButtonElement;close:()=>void;closing:boolean}){
  const {state,track}=useRadio();
  const ref=useRef<HTMLDialogElement>(null);
  const playing=state.status==="playing";
  const missing=state.unavailable.includes(track.id);
  useLayoutEffect(()=>{
    const panel=ref.current!;
    const mobile=matchMedia("(max-width:639px)");
    const controller=new AbortController();
    const options={signal:controller.signal};
    function position(){
      if(mobile.matches) return;
      const box=anchor.getBoundingClientRect();
      const top=Math.max(8,box.bottom+8);
      panel.style.setProperty("--top",top+"px");
      panel.style.setProperty("--left",Math.max(8,Math.min(box.right,document.documentElement.clientWidth-8)-352)+"px");
    }
    function open(){
      panel.close();
      if(mobile.matches) panel.showModal();
      else {position();panel.show();}
      panel.querySelector("button")?.focus({preventScroll:true});
    }
    open();
    mobile.addEventListener("change",open,options);
    window.addEventListener("resize",position,options);
    window.addEventListener("scroll",position,{...options,passive:true});
    window.addEventListener("mayulabs:intro",close,options);
    document.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();close();}},options);
    document.addEventListener("pointerdown",e=>{
      if(anchor.contains(e.target as Node)) return;
      const r=panel.getBoundingClientRect();
      if(!panel.contains(e.target as Node)||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
    },options);
    document.addEventListener("focusin",e=>{
      if(!mobile.matches&&!panel.contains(e.target as Node)&&!anchor.contains(e.target as Node)) close();
    },options);
    return ()=>{
      controller.abort();
      const restore=panel.contains(document.activeElement);
      panel.close();
      if(restore&&anchor.isConnected) anchor.focus({preventScroll:true});
    };
  },[anchor,close]);
  return <dialog ref={ref} aria-label="MayuFM" className="fm-panel" data-closing={closing}
    data-companion-ignore="" onCancel={e=>{e.preventDefault();close();}}>
    <div className="fm-title"><Meter active={playing}/>MayuFM<button aria-label="Close player" onClick={close}><X/></button></div>
    <Artwork id={track.id} src={track.artwork}/>
    <div className="fm-track" key={track.id}>
      <div><strong title={track.title}>{track.title}</strong>
        <small>{track.region} · {track.version}{state.status==="loading"&&" · Buffering…"}</small></div>
      {playing&&<Meter active/>}
    </div>
    <div role="status" className={missing||state.status==="error"?"fm-message":"sr-only"}>
      {missing?"Track unavailable.":state.status==="error"?"Couldn’t play this track. Try again.":state.status==="loading"?"Buffering…":
        (playing?"Playing ":"Paused ")+track.title}
    </div>
    <Progress key={"progress-"+track.id}/>
    <Controls/>
    <VolumeControl/>
    <Playlist/>
  </dialog>;
}
