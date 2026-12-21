import {Motion,settings as cfg,distance,type Point} from "./motion";
import {player,type Action} from "./player";

const backgrounds="html,body,main,section,footer,.intro,.details,.identity,.actions";
function eligible(e:MouseEvent) {
  const target=e.target;
  if (!(target instanceof HTMLElement) || !target.matches(backgrounds) || target.isContentEditable ||
    target.closest("[data-companion-ignore],a,button,nav,header,article,dialog,form,label,pre,code,[role],[tabindex]:not(main#main-content),.hint,.project-card,.filters,#activity,.gh-options") ||
    !window.getSelection()?.isCollapsed) return false;
  return !Array.from(target.childNodes).some(n=>n.nodeType===3 && n.textContent?.trim());
}

export function startCompanion(root:HTMLElement,onStay:(stay:boolean)=>void,fail:()=>void) {
  const animator=player(root.querySelector("i")!,fail);
  const motion=new Motion();
  const pos=motion.position;
  let stay=false, started=false, outside=false, mouse=true, moving=false, waking=false;
  let action:Action="Idle", restingSince=0, last=0, raf=0, timer=0, ran=false;
  let anchor:Point|undefined;
  let width=0,height=0,docHeight=0;
  const inset=36;
  function measure(){
    width=document.documentElement.clientWidth;
    height=innerHeight;
    docHeight=document.documentElement.scrollHeight;
  }
  measure();
  function clamp(p:Point) {
    p.x=Math.max(inset,Math.min(width-inset,p.x));
    p.y=Math.max(inset,Math.min((stay?docHeight:height)-inset,p.y));
    return p;
  }
  const covered=()=>document.documentElement.hasAttribute("data-identifying");
  const suspended=()=>covered() || document.hidden || (!stay && !mouse) || (stay && outside && !moving);
  function place(){
    root.style.transform="translate3d("+pos.x+"px,"+pos.y+"px,0)";
  }
  function show(next:Action){
    action=next;
    root.dataset.action=next;
    root.style.visibility="visible";
    if (!suspended()) animator.play(action,motion.row,motion.heading);
  }
  function stop(){
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    raf=0;
    animator.pause();
    root.removeAttribute("data-live");
  }
  function schedule(fn:()=>void,ms:number){
    clearTimeout(timer);
    timer=window.setTimeout(fn,ms);
  }
  function idle(){
    const elapsed=performance.now()-restingSince;
    if (stay) {
      if (elapsed>=cfg.staySit) return show("Sleep");
      show("Sit");
      return schedule(idle,cfg.staySit-elapsed);
    }
    if (elapsed>=cfg.sleep) return show("Sleep");
    if (elapsed<cfg.glance) {
      show("Idle");
      return schedule(idle,cfg.glance-elapsed);
    }
    const sitting=elapsed>=cfg.sit;
    const end=elapsed<cfg.sit ? cfg.sit : elapsed<cfg.snack ? cfg.snack : cfg.sleep;
    const special=elapsed<cfg.sit && Math.random()<cfg.glanceChance
      ? (Math.random()<0.5?"LookUp":"Nod") : elapsed>=cfg.snack && Math.random()<cfg.snackChance ? "Eat" : null;
    const normal=sitting?"Sit":"Idle";
    if (special && animator.duration(special)>0) {
      show(special);
      schedule(()=>{show(normal);schedule(idle,restingSince+end-performance.now());},animator.duration(special));
    } else {
      show(normal);
      schedule(idle,end-elapsed);
    }
  }
  function rest(){
    moving=false;
    restingSince=performance.now();
    motion.reset();
    if (!stay && ran && Math.random()<cfg.breathChance && animator.duration("DeepBreath")) {
      show("DeepBreath");
      schedule(idle,animator.duration("DeepBreath"));
    } else idle();
    ran=false;
    if (suspended()) stop();
  }
  function frame(now:number){
    raf=0;
    if (suspended()) return;
    const done=motion.step(now,Math.min(0.05,Math.max(0,(now-last)/1000)),stay);
    last=now;
    ran ||= motion.fast;
    clamp(pos);
    place();
    if (done) return rest();
    const gait=motion.fast ? "Run" : "Walk";
    if (action!==gait) show(gait);
    else animator.play(gait,motion.row,motion.heading);
    raf=requestAnimationFrame(frame);
  }
  function go(){
    waking=false;
    clearTimeout(timer);
    if (!stay && distance(pos,motion.goal)<=cfg.resume) return rest();
    moving=true;
    show("Walk");
    last=performance.now();
    if (!raf && !suspended()) raf=requestAnimationFrame(frame);
  }
  function wake(){
    waking=true;
    show("Wake");
    schedule(()=>{
      if (pos.y>64 && Math.random()<cfg.hopChance && animator.duration("Hop")) {
        show("Hop");
        schedule(go,animator.duration("Hop"));
      } else go();
    },animator.duration("Wake"));
  }
  function sync(){
    stop();
    if (!started || suspended()) return;
    root.dataset.live="";
    if (moving) go(); else if (waking) wake();
    else idle();
  }
  function pointer(e:PointerEvent){
    if(covered()) return;
    if (!started && !e.movementX && !e.movementY) {anchor={x:e.clientX,y:e.clientY};return;}
    if (e.pointerType!=="mouse" || stay || document.hidden) return;
    if (!mouse) {mouse=true;sync();}
    const p={x:e.clientX,y:e.clientY};
    if (anchor && distance(anchor,p)<(moving?1:cfg.wakeDistance)) return;
    anchor={...p};
    if (!started) {
      started=true;
      Object.assign(pos,clamp({x:p.x+(p.x>width/2?82:-82),y:p.y+50}));
      place();
      root.dataset.live="";
    }
    motion.follow(clamp(p),performance.now());
    if (moving || waking) return;
    if (action==="Sleep") wake();
    else go();
  }
  function doubleClick(e:MouseEvent){
    if (ignoreDoubleClick || !eligible(e) || e.button!==0 || e.defaultPrevented || (e instanceof PointerEvent && e.pointerType!=="mouse")) return;
    stop();
    measure();
    motion.reset();
    if (!started) {started=true;Object.assign(pos,clamp({x:e.clientX+90,y:e.clientY}));}
    stay=!stay;
    pos.y+=stay ? scrollY : -scrollY;
    outside=false;
    moving=waking=ran=false;
    mouse=true;
    root.style.position=stay?"absolute":"fixed";
    root.dataset.live="";
    clamp(pos);
    place();
    anchor={x:e.clientX,y:e.clientY};
    motion.goal=clamp({x:e.clientX,y:stay?e.pageY:e.clientY});
    onStay(stay);
    if (stay) go(); else wake();
  }
  const observer=new IntersectionObserver(([entry])=>{
    if (!stay || outside===!entry.isIntersecting) return;
    outside=!entry.isIntersecting;
    if (!moving) sync();
  });
  observer.observe(root);
  function resize(){
    measure();
    motion.path.length=0;
    clamp(pos);
    clamp(motion.goal);
    if (started) place();
  }
  function leave(){if (!stay){mouse=false;stop();}}
  let ignoreDoubleClick=false;
  function press(e:PointerEvent){
    // Synthesized dblclick events may not carry pointerType.
    ignoreDoubleClick=e.pointerType!=="mouse";
  }
  const abort=new AbortController();
  const options={signal:abort.signal,passive:true};
  window.addEventListener("mayulabs:intro",()=>{
    if(covered() && !stay){
      root.style.visibility="hidden";
      started=moving=waking=false;
      anchor=undefined;
      motion.reset();
    }
    sync();
  },options);
  window.addEventListener("pointermove",pointer,options);
  window.addEventListener("pointerdown",press,options);
  // A second click on empty padding can otherwise select a nearby word.
  window.addEventListener("mousedown",e=>{
    if (e.detail===2 && e.button===0 && !ignoreDoubleClick && eligible(e)) e.preventDefault();
  },{signal:abort.signal});
  window.addEventListener("dblclick",doubleClick,options);
  window.addEventListener("resize",resize,options);
  document.documentElement.addEventListener("mouseleave",leave,options);
  document.addEventListener("visibilitychange",sync,options);
  return ()=>{abort.abort();observer.disconnect();stop();animator.dispose();};
}
