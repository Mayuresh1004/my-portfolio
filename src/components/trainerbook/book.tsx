"use client";
import {lazy,Suspense,useEffect,useRef,useState,useSyncExternalStore,useTransition} from "react";
import {useRouter} from "next/navigation";
import {Plus,X} from "lucide-react";
import {subscribe,readPause} from "../pokemon-sprite";
import {TrainerCard} from "./card";
import {Pages} from "./pages";
import {Skeleton} from "./skeleton";
import {invite,remaining,size,trainerId,type Entry} from "./model";
const Editor=lazy(()=>import("./editor"));
const path=(n:number)=>n===1?"/trainerbook":"/trainerbook?page="+n;
const key="mayulabs-trainerbook-until";
const initial=()=>false;

function Countdown({until,expire}:{until:number;expire:(time:number)=>void}){
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{
    const timer=setInterval(()=>{
      const time=Date.now();
      if(!remaining(until,time)) expire(0);
      else setNow(time);
    },1000);
    return ()=>clearInterval(timer);
  },[until,expire]);
  return <small>You can sign again in {remaining(until,now)}.</small>;
}

export function Book({data,page,enabled,mock}:{data:{rows:Entry[];count:number}|null;page:number;enabled:boolean;mock:boolean}){
  const router=useRouter();
  const paused=useSyncExternalStore(subscribe,readPause,initial);
  const [moving,start]=useTransition();
  const [open,setOpen]=useState(false);
  const [fresh,setFresh]=useState<Entry|null>(null);
  const [preview,setPreview]=useState<Entry|null>(null);
  const [until,setUntil]=useState(0);
  const [daily,setDaily]=useState(false);
  const trigger=useRef<HTMLButtonElement|null>(null);
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(mock) return;
    try {
      const saved=Number(localStorage.getItem(key));
      if(remaining(saved,Date.now())) queueMicrotask(()=>setUntil(saved));
    } catch { /* Storage is optional. */ }
  },[mock]);
  useEffect(()=>{
    if(!fresh||page!==1||moving) return;
    const node=root.current?.querySelector<HTMLElement>('[data-fresh=true]');
    if(node){
      const rect=node.getBoundingClientRect();
      if(rect.top<0||rect.bottom>innerHeight) node.scrollIntoView({block:"nearest"});
    }
    const timer=setTimeout(()=>setFresh(null),4700);
    return ()=>clearTimeout(timer);
  },[fresh,page,moving]);
  function cooldown(time=0,limit=false){
    if(!remaining(time,Date.now())) return;
    setDaily(limit);setUntil(time);
    try {localStorage.setItem(key,String(time));} catch { /* Session only. */ }
  }
  function close(){
    setOpen(false);
    requestAnimationFrame(()=>((trigger.current?.isConnected&&!trigger.current.disabled)?trigger.current:root.current)?.focus({preventScroll:true}));
  }
  function navigate(n:number){
    root.current?.focus({preventScroll:true});
    root.current?.scrollIntoView({block:"start"});
    start(()=>router.push(path(n),{scroll:false}));
  }
  function save(entry:Entry,time?:number,limit?:boolean){
    close();
    if(mock){setPreview(entry);return;}
    cooldown(time,limit);
    setFresh(entry);
    if(page!==1) navigate(1);
  }
  const rows=preview?[preview]:data?.rows??[];
  const count=preview?1:data?.count??0;
  const sign=<button disabled={!enabled||!data||!!until||moving} className="btn primary" aria-haspopup="dialog"
    onClick={e=>{trigger.current=e.currentTarget;setOpen(true);}}>
    {until?"Signed ✓":<><Plus size={17}/> Sign Trainerbook</>}</button>;
  return <div ref={root} tabIndex={-1} className="tb-book" data-paused={paused} data-companion-ignore="">
    <div className="tb-summary">
      <div>
        <p role="status">{!data?"Trainerbook is temporarily unavailable.":<>
          {mock?"Development preview · Resets on reload":count+(count===1?" trainer signed":" trainers signed")}
          {!enabled&&" · Signing temporarily unavailable"}
        </>}</p>
        {!!until&&<>{daily&&<small>Daily limit reached. </small>}<Countdown until={until} expire={setUntil}/></>}
      </div>
      {data?sign:<button className="btn secondary" disabled={moving} onClick={()=>start(()=>router.refresh())}>Retry</button>}
    </div>
    <div role="status">{fresh&&page===1&&<div className="tb-success">
      <div>★ Your adventure has been recorded!<br/><small>Welcome, Trainer #{trainerId(fresh.id)}!</small></div>
      <button aria-label="Dismiss confirmation" onClick={()=>setFresh(null)}><X size={18}/></button>
    </div>}</div>
    {moving?<Skeleton/>:<>
      {data&&!rows.length&&<div className="tb-empty">No trainers have signed yet.<br/>Be the first to leave your mark.</div>}
      <div className="tb-cards">
        {rows.map(entry=><TrainerCard key={entry.id??entry.createdAt} entry={entry} fresh={fresh?.id===entry.id}/>)}
        {enabled&&!until&&invite(page,rows)&&<div className="tb-invite">
          <strong>Your adventure starts here.</strong>
          <p>Choose your trainer and partner to leave your mark on MayuLabs.</p>{sign}
        </div>}
      </div>
      <Pages page={page} count={Math.ceil(count/size)} change={n=>{setFresh(null);navigate(n);}}/>
    </>}
    {open&&<Suspense fallback={<p role="status">Opening editor…</p>}><Editor save={save} cooldown={cooldown} blocked={!!until} cancel={close} mock={mock}/></Suspense>}
  </div>;
}
