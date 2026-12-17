import {config} from "./startup";
import {site} from "@/config/site";
import {readPause} from "../pokemon-sprite";

export const trainer={name:site.name,age:20,region:"Mumbai, IN"} as const;

const t={activate:250,open:500,scan:950,search:1650,found:2050,reveal:3350,end:3850,
  fade:100,stagger:65,settle:80};
const ease="cubic-bezier(.22,1,.36,1)";
const slide="cubic-bezier(.55,.05,.23,1)";


function sequence(dialog:HTMLDialogElement,signal:AbortSignal,finish:()=>void){
  const find=(selector:string)=>dialog.querySelector<HTMLElement>(selector)!;
  function animate(selector:string,frames:Keyframe[],start:number,end:number,easing="linear"){
    return find(selector).animate(frames,{delay:start,duration:end-start,fill:"both",easing});
  }
  const fade=(selector:string,start:number,end:number,from=0,to=1)=>
    animate(selector,[{opacity:from},{opacity:to}],start,end);
  const out=(selector:string,start:number,end:number)=>fade(selector,start,end,1,0);
  const rise=(selector:string,start:number)=>fade(selector,start,start+t.fade);
  const {activate,open,scan,search,found,reveal,end,settle}=t;
  animate(".dex-device",[{opacity:0,transform:"translateY(9px) scale(.96)"},{opacity:1,transform:"none"}],0,activate,ease);
  animate(".dex-lens i",[{opacity:0},{opacity:1},{opacity:.65}],activate,open);
  animate(".dex-seam",[{opacity:0},{opacity:1},{opacity:0}],open-t.fade,open+t.fade);
  out(".dex-lens",open,open+t.fade);
  for(const [part,sign] of [["upper",-1],["lower",1]] as const){
    const y=(amount:number)=>({transform:"translateY("+amount*sign+"px)"});
    animate(".dex-"+part,[{...y(-140),opacity:1,easing:slide},{...y(2),offset:(scan-open-settle)/(end-open)},
      {...y(0),offset:(scan-open)/(end-open)},{...y(0),opacity:1,offset:(reveal-open)/(end-open),easing:slide},
      {...y(142),opacity:0}],open,end);
  }
  animate(".dex-glass",[{transform:"scaleY(.11)",opacity:.6},{transform:"scaleY(.11)",opacity:1,offset:(open-activate)/(scan-activate),easing:slide},
    {transform:"none",opacity:1}],activate,scan);
  out(".dex-glass",reveal,reveal+260);
  rise(".dex-portrait",scan-settle);
  animate(".dex-frame",[{transform:"scale(1.15)"},{transform:"none"}],search,found,ease);
  animate(".dex-frame",[{color:"#67e8f9"},{color:"#6ee7b7"}],found,found+t.fade);

  out(".dex-frame",reveal,reveal+t.fade);
  // Clip the entire trail once the beam passes the portrait, including on replay.
  animate(".dex-sweep i",[{transform:"translateY(-110%)"},{transform:"translateY(0)",offset:(search-scan)/(search+t.fade-scan)},
    {transform:"translateY(32%)"}],scan,search+t.fade);
  out(".dex-sweep",search,search+t.fade);
  for(const [part,start,stop] of [["scan",scan,search],["search",search,found]] as const){
    const fraction=settle/(stop-start);
    animate(".dex-"+part,[{opacity:0},{opacity:1,offset:fraction},{opacity:1,offset:1-fraction},{opacity:0}],start,stop);
  }
  const cue=animate(".dex-readout strong",[{opacity:0},{opacity:1,offset:t.fade/(reveal-found)},{opacity:1}],found,reveal);
  Object.keys(trainer).forEach((_,index)=>rise(".dex-readout dl div:nth-child("+(index+1)+")",found+t.stagger*(index+1)));
  out(".dex-readout",reveal,reveal+t.fade);
  const shade=out(".dex-shade",reveal,end);
  shade.onfinish=finish;

  // Measure after entrance transforms have settled. Recompute if the viewport changes mid-flight.
  const portrait=find(".dex-portrait img");
  let flight:Animation|undefined;

  function fly(){
    if(signal.aborted) return;
    try {
      const dest=document.querySelector<HTMLImageElement>(".brand img");
      const to=dest?.getBoundingClientRect();
      const from=portrait.parentElement!.getBoundingClientRect();
      const elapsed=Math.max(0,Number(shade.currentTime)-reveal);
      flight?.cancel();
      if(!to || !dest?.naturalWidth || !to.width || to.bottom<=0 || to.top>=innerHeight){
        flight=portrait.animate([{opacity:1},{opacity:0}],{duration:end-reveal,fill:"both"});
      } else {
        const x=to.left-from.left+(to.width-from.width)/2;
        const y=to.top-from.top+(to.height-from.height)/2;
        flight=portrait.animate([{transform:"none"},{transform:"translate("+x+"px,"+y+"px) scale("+to.width/from.width+")"}],
          {duration:end-reveal,easing:slide,fill:"both"});
      }
      flight.currentTime=elapsed;
    } catch {finish();}
  }
  cue.onfinish=()=>{
    if(signal.aborted) return;
    fly();
    window.addEventListener("resize",fly,{signal});
  };
}

export function connectIntro(dialog:HTMLDialogElement){
  if(!dialog.showModal || !window.matchMedia || !window.AbortController) return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const root=document.documentElement;
  const button=dialog.querySelector("button")!;
  const portrait=dialog.querySelector("img")!;
  const lifecycle=new AbortController();
  const options={signal:lifecycle.signal};
  let run:AbortController|undefined;
  let timeout:number;
  function notify(){window.dispatchEvent(new Event("mayulabs:intro"));}
  function finish(){
    if(!run) return;
    run.abort();
    run=undefined;
    clearTimeout(timeout);
    root.removeAttribute("data-identifying");
    dialog.close();
    notify();
    dialog.getAnimations?.({subtree:true}).forEach(animation=>animation.cancel());
  }
  function play(manual:boolean){
    if(run || lifecycle.signal.aborted || !dialog.isConnected) return;
    const still=motion.matches || readPause();
    if(!manual && (!config.automatic || still || location.hash || scrollY || document.hidden)) return;
    if(!still && (!dialog.animate || !dialog.getAnimations)) return;
    if(portrait.complete && !portrait.naturalWidth) return;
    run=new AbortController();
    const {signal}=run;
    timeout=window.setTimeout(finish,config.limit);
    try {
      try {sessionStorage.setItem(config.key,"1");} catch { /* In-memory guard remains active. */ }
      dialog.toggleAttribute("data-static",still);
      button.firstChild!.textContent=still?"Close ":"Skip intro ";
      root.setAttribute("data-identifying",innerWidth>root.clientWidth?"gutter":"overlay");
      dialog.showModal();
      notify();
      if(!still) sequence(dialog,signal,finish);
      portrait.decode?.().catch(()=>{if(!signal.aborted) finish();});
    } catch {finish();}
  }
  button.addEventListener("click",finish,options);
  dialog.addEventListener("cancel",e=>{e.preventDefault();finish();},options);
  portrait.addEventListener("error",finish,options);
  motion.addEventListener("change",finish,options);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) finish();},options);
  window.addEventListener("pagehide",finish,options);
  window.addEventListener("popstate",finish,options);
  window.addEventListener("mayulabs:replay",()=>play(true),options);
  // Strict Mode disposes its trial mount before this microtask runs.
  queueMicrotask(()=>{
    const release=window.releaseTrainerCover;
    if(lifecycle.signal.aborted || !release) return;
    const focused=document.activeElement;
    release();
    if(focused===document.body || focused===button) play(false);
  });
  return ()=>{lifecycle.abort();finish();};
}
