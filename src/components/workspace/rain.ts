import {scene} from "./config";

export function rainController(canvas:HTMLCanvasElement) {
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  const r=scene.rain;
  const panes=new Path2D(r.panes);
  const drops=Array.from({length:r.count},(_,i)=>({
    x:Math.random()*r.width, y:Math.random()*r.height,
    length:i%13===0 ? 35 : 12+Math.random()*15,
    speed:180+Math.random()*230, thickness:i%13===0 ? 2.5 : 1.6,
    alpha:0.09+Math.random()*0.15,
  }));
  let count:number=r.count, timer=0, last=0, running=false;
  function resize(){
    const small=matchMedia("(max-width:639px)").matches;
    const dpr=Math.min(devicePixelRatio,small?1.5:2);
    canvas.width=Math.round(canvas.clientWidth*dpr);
    canvas.height=Math.round(canvas.clientHeight*dpr);
    count=small?r.smallCount:r.count;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function paint(){
    if (!ctx || !running) return;
    const now=performance.now();
    const dt=Math.min(0.08,(now-last)/1000);
    last=now;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.scale(canvas.width/r.width,canvas.height/r.height);
    ctx.translate(-r.x,0);
    ctx.clip(panes);
    const day=document.documentElement.dataset.theme==="light";
    const limit=day?count/2:count;
    for(let i=0;i<limit;i++){
      const d=drops[i];
      d.y+=dt*d.speed;
      d.x-=dt*d.speed*0.19;
      if (d.y>r.height+d.length) {d.y=0;d.x=Math.random()*r.width;}
      if (d.x<0) d.x+=r.width;
      ctx.strokeStyle=day?"#b6cbd8":i%4?"#b8d3ed":"#e4efff";
      ctx.globalAlpha=d.alpha*(day ? .72 : 1);
      ctx.lineWidth=d.thickness;
      ctx.beginPath();
      ctx.moveTo(r.x+d.x,d.y);
      ctx.lineTo(r.x+d.x+d.length*0.19,d.y-d.length);
      ctx.stroke();
    }
    ctx.restore();
    timer=window.setTimeout(paint,1000/r.fps);
  }
  function pause(){
    running=false;
    clearTimeout(timer);
    ctx?.clearRect(0,0,canvas.width,canvas.height);
  }
  return {
    setActive(active:boolean){
      if(active===running) return;
      if(!active) return pause();
      running=true;
      last=performance.now();
      paint();
    },
    dispose(){pause();observer.disconnect();},
  };
}
