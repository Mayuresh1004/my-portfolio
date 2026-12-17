"use client";
import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {Plus} from "lucide-react";
import {TrainerCard} from "./card";
import {examples,repository} from "./repository";
import {Pages} from "./pages";
import type {Draft,Entry} from "./model";
const Editor=lazy(()=>import("./editor"));

export function Book(){
  const [local,setLocal]=useState<Entry[]|null>(null);
  const [open,setOpen]=useState(false);
  const [page,setPage]=useState(1);
  const [notice,setNotice]=useState("");
  const trigger=useRef<HTMLButtonElement>(null);
  const rows=[...local??[],...examples];
  useEffect(()=>{
    queueMicrotask(()=>setLocal(repository.list()));
  },[]);
  useEffect(()=>{
    if(!notice) return;
    const timer=setTimeout(()=>setNotice(""),4500);
    return ()=>clearTimeout(timer);
  },[notice]);
  function close(){setOpen(false);trigger.current?.focus({preventScroll:true});}
  function save(draft:Draft){
    const {entries,saved}=repository.add(draft);
    setLocal(entries);setPage(1);close();
    setNotice(saved?"Your trainer card has been created locally!":"Storage unavailable. This preview lasts until reload.");
    trigger.current?.scrollIntoView({block:"nearest"});
  }
  return <div className="tb-book" data-companion-ignore="">
    <div className="tb-summary">
      <p role="status">{notice||<>Local preview · {rows.length} {rows.length===1?"entry":"entries"}{examples.length>0?" including examples":""} · Only visible to you</>}</p>
      <button className="btn primary" ref={trigger} aria-haspopup="dialog" onClick={()=>setOpen(true)}><Plus size={17}/> Sign Trainerbook</button>
    </div>
    {local&&rows.length===0&&<div className="tb-empty">No trainers have signed yet.<br/>Be the first to leave your mark.</div>}
    <div className="tb-cards">
      {rows.slice((page-1)*8,page*8).map((entry,i)=><TrainerCard key={entry.createdAt} entry={entry} fresh={!!notice&&i===0&&page===1}/>)}
    </div>
    <Pages page={page} count={Math.ceil(rows.length/8)} change={n=>{setPage(n);setNotice("");trigger.current?.scrollIntoView({block:"start"});}}/>
    {open&&<Suspense fallback={<p role="status">Opening editor…</p>}><Editor save={save} cancel={close}/></Suspense>}
  </div>;
}
