import {useLayoutEffect,useRef,useState} from "react";
import {Check,Dices,X} from "lucide-react";
import {all,anonymous,avatars,byId,defaults,search,themes,trainerName,valid,type Draft} from "./model";
import {Avatar,Partner} from "./sprites";
import {TrainerCard} from "./card";
import {Pages} from "./pages";

const steps=["What’s your name?","Choose your partner","Make it yours","Leave a message","Review your card"];
function Mark({active}:{active:boolean}){
  return active?<Check className="tb-check" size={16} aria-hidden="true"/>:null;
}
function Picker({id,choose}:{id:number;choose:(id:number)=>void}){
  const [text,setText]=useState("");
  const [popular,setPopular]=useState(true);
  const [page,setPage]=useState(1);
  const results=search(text,popular);
  const grid=useRef<HTMLDivElement>(null);
  function surprise(){
    const pool=all.filter(p=>p.id!==id);
    choose(pool[Math.floor(Math.random()*pool.length)].id);
  }
  function filter(value:string){
    setText(value);
    setPage(1);
    if(value.trim()) setPopular(false);
  }
  return <>
    <div className="tb-search"><input type="search" aria-label="Search Pokémon" placeholder="Search by name or Pokédex number..." value={text} onChange={e=>filter(e.target.value)}/>
      {text&&<button type="button" aria-label="Clear search" onClick={()=>filter("")}><X size={16}/></button>}</div>
    <div className="tb-tabs">
      {["Popular","All"].map((label,i)=><button key={label} type="button" aria-pressed={popular===(i===0)}
        onClick={()=>{setPopular(!i);filter("");}}>{label}</button>)}
      <button type="button" onClick={surprise}><Dices size={15}/> Surprise me</button>
    </div>
    <div ref={grid} className="tb-choices tb-species">
      {results.slice((page-1)*24,page*24).map(p=><button type="button" key={p.id} onClick={()=>choose(p.id)} aria-pressed={p.id===id}>
        <Partner id={p.id}/>{p.name}<Mark active={p.id===id}/></button>)}
    </div>
    {!results.length&&<p role="status">No Pokémon found. Try another name or number.</p>}
    <Pages page={page} count={Math.ceil(results.length/24)} change={n=>{setPage(n);grid.current?.scrollIntoView({block:"start"});}}/>
    <p aria-live="polite" className="tb-selection">Selected · {byId.get(id)?.name}</p>
  </>;
}

export default function Editor({save,cancel}:{save:(draft:Draft)=>void;cancel:()=>void}){
  const [draft,setDraft]=useState(defaults);
  const [step,setStep]=useState(0);
  const [error,setError]=useState("");
  const [createdAt]=useState(()=>new Date().toISOString());
  const modal=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const closing=useRef(false);
  useLayoutEffect(()=>{
    const dialog=modal.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  useLayoutEffect(()=>{
    heading.current?.focus({preventScroll:true});
    heading.current?.closest(".tb-scroll")?.scrollTo(0,0);
  },[step]);
  function finish(action:()=>void){
    if(closing.current) return;
    closing.current=true;
    const node=modal.current!;
    if(matchMedia("(prefers-reduced-motion:reduce)").matches||!node.animate) return action();
    node.animate([{opacity:1},{opacity:0,transform:"scale(.99)"}],{duration:130,fill:"forwards"}).onfinish=action;
  }
  function go(next:number){setError("");setStep(next);}
  const last=step===4;
  return <dialog ref={modal} className="tb-modal" data-companion-ignore="" aria-labelledby="tb-step"
    onCancel={e=>{e.preventDefault();finish(cancel);}}>
    <form onSubmit={e=>{
      e.preventDefault();
      if(step>=3&&!valid(draft)){setError("Write a message before continuing.");return;}
      if(last) finish(()=>save(draft)); else go(step+1);
    }}>
      <div className="tb-bar"><span>Sign Trainerbook</span><small>Step {step+1} / 5</small>
        <button type="button" aria-label="Close" onClick={()=>finish(cancel)}><X size={20}/></button></div>
      <div className="tb-scroll" data-last={last}>
        <div className="tb-fields" key={step}>
          <h2 id="tb-step" ref={heading} tabIndex={-1}>{steps[step]}</h2>
          {step===0&&<>
            <label>Trainer name <small>Optional</small>
              <input value={draft.name} maxLength={24} placeholder={anonymous} onChange={e=>setDraft({...draft,name:e.target.value})}/>
            </label>
            <fieldset><legend>Trainer avatar</legend><div className="tb-choices tb-trainers">
              {avatars.map(name=><button key={name} type="button" aria-pressed={draft.avatar===name} onClick={()=>setDraft({...draft,avatar:name})}>
                <Avatar id={name}/>{trainerName(name)}<Mark active={draft.avatar===name}/></button>)}
            </div></fieldset>
          </>}
          {step===1&&<Picker id={draft.partner} choose={partner=>setDraft({...draft,partner})}/>}
          {step===2&&<div className="tb-choices tb-themes">{themes.map(theme=><button key={theme} type="button"
            data-theme={theme} aria-pressed={draft.theme===theme} onClick={()=>setDraft({...draft,theme})}>
            <i/>{theme}<Mark active={draft.theme===theme}/></button>)}</div>}
          {step===3&&<>
            <label>Message
              <textarea required aria-describedby="tb-count" aria-invalid={!!error} maxLength={280} rows={6} value={draft.message}
                placeholder="Say hello, share some feedback or tell me about your favourite Pokémon..."
                onChange={e=>{setDraft({...draft,message:e.target.value});setError("");}}/>
            </label>
            <small id="tb-count" aria-live="polite">{draft.message.length} / 280</small>
            {error&&<p role="alert">{error}</p>}
          </>}
          {last&&<p>This preview stays in this browser. Nothing will be posted publicly.</p>}
        </div>
        <div className="tb-preview">
          <small>Local preview</small>
          <TrainerCard preview entry={{...draft,id:null,createdAt}}/>
        </div>
      </div>
      <div className="tb-bottom">
        <button type="button" className="btn secondary" onClick={()=>step?go(step-1):finish(cancel)}>{step?"Back":"Cancel"}</button>
        <button className="btn primary" type="submit">{last?"Sign Trainerbook":step===3?"Preview card":"Next"}</button>
      </div>
    </form>
  </dialog>;
}
