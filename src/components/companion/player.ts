import {stride} from "./stride";
import {settings} from "./motion";

export type Action = "Run"|"Walk"|"Idle"|"Sit"|"Sleep"|"Wake"|"LookUp"|"Eat"|"Nod"|"DeepBreath"|"Hop";
type Sheet = {src:string; w:number; h:number; rows:number; ticks:number[]};
export const sheets:Partial<Record<Action,Sheet>> = JSON.parse(process.env.COMPANION_MANIFEST || "{}");
export const available = Boolean(sheets.Walk && sheets.Idle);
const total = (sheet:Sheet)=>sheet.ticks.reduce((a,b)=>a+b,0);

export function player(el:HTMLElement,fail:()=>void) {
  const loaded = new Map<Action,Sheet>();
  const pending = new Map<Action,HTMLImageElement>();
  const failed = new Set<Action>();
  let name:Action="Idle", row=0, start=0, timer=0, active=false;
  let shown:Sheet|undefined;

  function load(key:Action) {
    const sheet=sheets[key];
    if (!sheet || loaded.has(key) || pending.has(key) || failed.has(key)) return;
    const img=new Image();
    pending.set(key,img);
    img.onerror=()=>{
      pending.delete(key);
      failed.add(key);
      if (key==="Idle" || key==="Walk") fail();
      else if (active) draw();
    };
    img.onload=()=>{
      pending.delete(key);
      loaded.set(key,sheet);
      if (active) draw();
    };
    img.src=sheet.src;
  }

  // Idle columns 1–4 have a horizontal body and a two-pixel arc.
  // Normalize the ground line before adding the independent four-paw cycle.
  const floor=[27,30,28,30,31,30,28,30];
  const runTicks=[4,4,3,4];
  const root=el.parentElement!;
  root.style.setProperty("--run-scale",String(settings.scale));

  function draw() {
    clearTimeout(timer);
    const idle=loaded.get("Idle");
    const run=name==="Run" && idle?.w===40 && idle.h===56 && idle.rows===8 && idle.ticks.length>=5;
    const sheet=run ? idle : loaded.get(name==="Run" ? "Walk" : name) || idle;
    if (!sheet || !active) return;
    if (sheet!==shown) {
      shown=sheet;
      const {w,h,src}=sheet;
      Object.assign(el.style,{
        width:w+"px",height:h+"px",backgroundImage:'url("'+src+'")',
        transform:"translate(-50%,-50%) scale("+settings.scale+")",
      });
    }
    const elapsed=(performance.now()-start)*0.06;
    if (run) {
      const ticks=elapsed%15;
      let end=0;
      const phase=runTicks.findIndex(t=>(end+=t)>ticks);
      el.style.backgroundPosition=(-(phase+1)*sheet.w)+"px "+(-row*sheet.h)+"px";
      const lift=34-floor[row]-[2,3,4,3][phase];
      el.style.marginTop=lift*settings.scale+"px";
      root.style.setProperty("--paws",stride(row,phase));
      root.style.setProperty("--paw-offset",(lift-[0,1,2,1][phase])*settings.scale+"px");
      timer=window.setTimeout(draw,Math.ceil((end-ticks)/0.06));
      return;
    }
    const loop=sheet!==loaded.get(name) || name==="Idle" || name==="Walk" || name==="Sleep";
    const ticks=loop ? elapsed%total(sheet) : Math.min(total(sheet)-0.01,elapsed);
    let end=0;
    const frame=sheet.ticks.findIndex(t=>(end+=t)>ticks);
    el.style.backgroundPosition=(-frame*sheet.w)+"px "+(-row%sheet.rows*sheet.h)+"px";
    // Compensate for the changing foot baseline in the sit and wake strips.
    const offset=sheet===loaded.get("Sit") ? [1,3,6][frame] :
      sheet===loaded.get("Wake") ? [10,5,1,1,1][frame] : sheet===loaded.get("Sleep") ? 2 : 0;
    el.style.marginTop=-(offset||0)*settings.scale+"px";
    if (sheet.ticks.length>1 && (loop || frame<sheet.ticks.length-1)) timer=window.setTimeout(draw,Math.ceil((end-ticks)/0.06));
  }
  load("Idle");
  load("Walk");
  return {
    play(action:Action,direction:number) {
      if (name!==action) start=performance.now();
      if (name===action && direction===row && active) return;
      name=action;
      row=direction;
      active=true;
      load(name);
      draw();
    },
    duration(action:Action) {
      const sheet=sheets[action];
      return sheet && !failed.has(action) ? total(sheet)/0.06 : 0;
    },
    pause(){active=false;clearTimeout(timer);},
    dispose(){
      active=false;
      clearTimeout(timer);
      pending.forEach(img=>{img.onload=null;img.onerror=null;});
    },
  };
}
