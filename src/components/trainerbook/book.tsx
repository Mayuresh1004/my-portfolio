"use client";
import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {useRouter} from "next/navigation";
import {Plus} from "lucide-react";
import {TrainerCard} from "./card";
import {Pages} from "./pages";
import {size,type Entry} from "./model";
const Editor=lazy(()=>import("./editor"));
const path=(n:number)=>n===1?"/trainerbook":"/trainerbook?page="+n;

export function Book({data,page,enabled,mock}:{data:{rows:Entry[];count:number}|null;page:number;enabled:boolean;mock:boolean}){
  const router=useRouter();
  const [open,setOpen]=useState(false);
  const [fresh,setFresh]=useState<Entry|null>(null);
  const [preview,setPreview]=useState<Entry|null>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!fresh) return;
    const timer=setTimeout(()=>setFresh(null),4500);
    return ()=>clearTimeout(timer);
  },[fresh]);
  function close(){setOpen(false);trigger.current?.focus({preventScroll:true});}
  function save(entry:Entry){
    close();
    if(mock) setPreview(entry);
    setFresh(entry);
    if(page!==1) router.push(path(1));
    trigger.current?.scrollIntoView({block:"nearest"});
  }
  const rows=preview?[preview]:data?.rows??[];
  const count=preview?1:data?.count??0;
  return <div className="tb-book" data-companion-ignore="">
    <div className="tb-summary">
      <p role="status">{!data?"Trainerbook is temporarily unavailable.":<>
        {mock?"Development preview · Resets on reload":count+(count===1?" entry":" entries")}
        {!enabled?" · Signing temporarily unavailable":fresh&&!mock?" · Your adventure has been recorded!":""}
      </>}</p>
      <button disabled={!enabled||!data} className="btn primary" ref={trigger} aria-haspopup="dialog" onClick={()=>setOpen(true)}><Plus size={17}/> Sign Trainerbook</button>
    </div>
    {data&&!rows.length&&<div className="tb-empty">No trainers have signed yet.<br/>Be the first to leave your mark.</div>}
    <div className="tb-cards">
      {rows.map(entry=><TrainerCard key={entry.id??entry.createdAt} entry={entry} fresh={fresh?.id===entry.id}/>)}
    </div>
    <Pages page={page} count={Math.ceil(count/size)} change={n=>{setFresh(null);router.push(path(n));}}/>
    {open&&<Suspense fallback={<p role="status">Opening editor…</p>}><Editor save={save} cancel={close} mock={mock}/></Suspense>}
  </div>;
}
