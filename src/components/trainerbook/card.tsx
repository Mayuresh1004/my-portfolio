import {useEffect,useLayoutEffect,useRef,useState} from "react";
import {trainerId,anonymous,byId,trainerName,type Entry} from "./model";
import {Avatar,Partner} from "./sprites";

const date=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"Asia/Kolkata"});
function Greeting({id}:{id:number}){
  const [tap,setTap]=useState(0);
  const name=byId.get(id)?.name;
  useEffect(()=>{
    if(!tap) return;
    const timer=setTimeout(()=>setTap(0),1500);
    return ()=>clearTimeout(timer);
  },[tap]);
  return <>
    <button type="button" className="tb-greet" aria-label={"Say hello to "+name} onClick={()=>setTap(n=>n+1)}>
      <span data-hop={!!tap} data-even={tap%2===0}><Partner id={id} portrait/></span>
    </button>
    <span className="tb-bubble" role="status">{tap?name+"!":""}</span>
  </>;
}

export function TrainerCard({entry,preview=false,fresh=false}:{entry:Entry;preview?:boolean;fresh?:boolean}){
  const [long,setLong]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const text=useRef<HTMLParagraphElement>(null);
  useLayoutEffect(()=>{
    const node=text.current!;
    const check=()=>setLong(node.scrollHeight>parseFloat(getComputedStyle(node).lineHeight)*3+1);
    const observer=new ResizeObserver(check);
    observer.observe(node);
    check();
    return ()=>observer.disconnect();
  },[entry.message]);
  return <article className="tb-card" data-theme={entry.theme} data-fresh={fresh}>
    <div className="tb-face">
      <div className="tb-id"><strong>Trainer Card</strong>{entry.owner&&<small className="tb-owner">★ Owner</small>}<span>ID No. {trainerId(entry.id)}</span></div>
      <div className="tb-body">
        <dl>{[["Name",entry.name.trim()||anonymous],["Partner",byId.get(entry.partner)?.name],["Signed",date.format(new Date(entry.createdAt))]].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd dir="auto">{value}</dd></div>)}</dl>
        <div className="tb-portrait" role="group" aria-label={trainerName(entry.avatar)+" with "+byId.get(entry.partner)?.name}>
          <Avatar key={entry.avatar} id={entry.avatar}/><Greeting key={entry.partner} id={entry.partner}/>
        </div>
      </div>
      <div className="tb-message">
        <p ref={text} data-open={preview||expanded} dir="auto">{entry.message||"Your message will appear here."}</p>
        {long&&!preview&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?"Show less ▴":"Read more ▾"}</button>}
      </div>
    </div>
  </article>;
}
