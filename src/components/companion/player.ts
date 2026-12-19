import {settings} from "./motion";

export type Action = "Run"|"Walk"|"Idle"|"Sit"|"Sleep"|"Wake"|"LookUp"|"Eat"|"Nod"|"DeepBreath"|"Hop";
type Sheet = {src:string; w:number; h:number; rows:number; ticks:number[]};
export const sheets:Partial<Record<Action,Sheet>> = JSON.parse(process.env.COMPANION_MANIFEST || "{}");
// Run is a standalone animated GIF. It never uses the PMD frame clock.
sheets.Run={src:"/assets/sprites/pikachu.gif?v=d71190e2",w:480,h:342,rows:1,ticks:[1]};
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

  // Retain the last horizontal facing during north/south movement.
  let facing=1, pitch=0;
  function draw() {
    clearTimeout(timer);
    if (!active) return;

    const run=loaded.get("Run");
    if (name==="Run" && run) {
      if (shown!==run) {
        shown=run;
        const width=44;
        Object.assign(el.style,{
          width:width+"px",height:width*run.h/run.w+"px",marginTop:"-4px",
          backgroundImage:'url("'+run.src+'")',backgroundPosition:"center",
          backgroundSize:"contain",imageRendering:"auto",
        });
      }
      el.style.transform="translate(-50%,-50%) scaleX("+facing+") rotate("+pitch+"deg)";
      return;
    }
    const sheet=name==="Run" ? loaded.get("Walk") : loaded.get(name) || loaded.get("Idle");
    if (!sheet) return;
    if (sheet!==shown) {
      shown=sheet;
      const {w,h,src}=sheet;
      Object.assign(el.style,{
        backgroundSize:"auto",imageRendering:"pixelated",
        width:w+"px",height:h+"px",backgroundImage:'url("'+src+'")',
        transform:"translate(-50%,-50%) scale("+settings.scale+")",
      });
    }
    const elapsed=(performance.now()-start)*0.06;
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

  return {
    play(action:Action,direction:number,heading:number) {
      // The walk rows have a broad horizontal dead zone. Use actual velocity
      // for the side-view GIF while keeping the last facing near vertical.
      if (action==="Run") {
        const dx=Math.cos(heading), dy=Math.sin(heading);
        const nextFacing=Math.abs(dx)<0.16 ? facing : Math.sign(dx);
        const angle=Math.atan2(dy,Math.abs(dx))*180/Math.PI;
        const nextPitch=Math.round(Math.max(-24,Math.min(24,angle*0.75)));
        if (active && name===action && pitch===nextPitch && facing===nextFacing && row===direction) return;
        pitch=nextPitch;
        facing=nextFacing;
      } else if(direction%4!==0) facing=direction<4 ? 1 : -1;
      if (name!==action) start=performance.now();
      if (action!=="Run" && name===action && direction===row && active) return;
      name=action;
      row=direction;
      active=true;
      // A fine pointer can be present without ever moving on the page.
      load("Idle");
      if (name==="Run") load("Walk");
      load(name);
      draw();
    },
    duration(action:Action) {
      const sheet=sheets[action];
      return sheet && !failed.has(action) ? total(sheet)/0.06 : 0;
    },
    pause(){
      active=false;
      clearTimeout(timer);
      if (shown && shown===loaded.get("Run")) {
        shown=undefined;
        el.style.backgroundImage="none";
      }
    },
    dispose(){
      active=false;
      clearTimeout(timer);
      pending.forEach(img=>{img.onload=null;img.onerror=null;});
    },
  };
}
