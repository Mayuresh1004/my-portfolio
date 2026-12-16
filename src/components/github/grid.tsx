import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { shift, type Calendar } from "@/lib/github/calendar";

const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const moves:Record<string,number> = {ArrowUp:-1,ArrowDown:1,ArrowLeft:-7,ArrowRight:7};
const formatter = new Intl.DateTimeFormat("en-US",{dateStyle:"long",timeZone:"UTC"});
function details(start:string,i:number,count:number) {
  const [,m,d] = shift(start,i).split("-");
  const month = Number(m)-1;
  const date = formatter.format(new Date(shift(start,i)));
  const label = count===1 ? "1 contribution" : (count || "No")+" contributions";
  return {month,date,label,first:d==="01"};
}

const Cells = memo(function Cells({data,offset}:{data:Calendar;offset:number}) {
  // Keep the first full month aligned even when the leading month is short.
  const start = new Date(data.start);
  const nextMonth = new Date(data.start);
  nextMonth.setUTCMonth(start.getUTCMonth()+1, 1);
  const leadingWeeks = Math.floor((offset + (nextMonth.getTime()-start.getTime()) / 86400000) / 7);
  const labels: React.ReactNode[] = [];
  const cells = data.days.map(([count,level],i)=>{
    const {label,date,month,first} = details(data.start,i,count);
    const col = Math.floor((offset+i)/7);
    if ((first || (i === 0 && leadingWeeks >= 3)) && col < 52) {
      labels.push(<span key={col} style={{gridColumn:col+1,gridRow:1}}>{months[month]}</span>);
    }
    return <button type="button" key={i} data-day={i} tabIndex={i===data.days.length-1?0:-1}
      aria-label={label+", "+date} style={{gridColumn:col+1,gridRow:2+(offset+i)%7,backgroundColor:"var(--l"+level+")"}}/>;
  });
  return <>{labels}{cells}</>;
});

type Tip = {left:number;top:number;date:string;label:string};
export const Grid = memo(function Grid({data}:{data:Calendar}) {
  const scroll = useRef<HTMLDivElement>(null);
  const [tip,setTip] = useState<Tip|null>(null);
  const offset = new Date(data.start).getUTCDay();
  const cols = Math.max(53,Math.ceil((offset+data.days.length)/7));
  useLayoutEffect(()=>{
    const el = scroll.current!;
    const last = el.querySelector<HTMLButtonElement>("button:last-child")!;
    el.scrollLeft = Math.max(0,last.getBoundingClientRect().right-el.getBoundingClientRect().right+4);
  },[]);
  const visible = !!tip;
  useEffect(()=>{
    if (!visible) return;
    const close = ()=>setTip(null);
    const escape = (e:KeyboardEvent)=>{if (e.key==="Escape") close();};
    const outside = (e:PointerEvent)=>{if (!scroll.current?.contains(e.target as Node)) close();};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    window.addEventListener("resize",close);
    window.addEventListener("scroll",close,true);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("keydown",escape);
      window.removeEventListener("resize",close);
      window.removeEventListener("scroll",close,true);
    };
  },[visible]);

  function show(target:EventTarget) {
    if (!(target instanceof HTMLButtonElement)) return;
    const i = Number(target.dataset.day);
    const rect = target.getBoundingClientRect();
    const {date,label} = details(data.start,i,data.days[i][0]);
    setTip({date,label,left:Math.max(89,Math.min(innerWidth-89,rect.left+rect.width/2)),
      top:rect.top>76 ? rect.top-68 : rect.bottom+8});
  }
  const metrics = [
    [data.total.toLocaleString("en-US"),data.total===1?"contribution":"contributions"],
    [data.active,data.active===1?"active day":"active days"],
    [data.longest+"d","longest streak"],[data.streak+"d",data.historical?"end-of-year streak":"current streak"]
  ];
  return <>
    <div className="gh-plot" style={{"--cols":cols} as CSSProperties}>
      <div className="gh-axis" aria-hidden="true">{["Mon","Wed","Fri"].map((day,i)=>
        <span key={day} style={{gridRow:3+i*2}}>{day}</span>)}</div>
      <div className="gh-scroll" ref={scroll}>
        <div className="gh-days" role="group" aria-label="Daily contributions. Use arrow keys to explore dates."
          onPointerOver={e=>{if(e.pointerType==="mouse") show(e.target);}}
          onPointerLeave={e=>{if(e.pointerType==="mouse") setTip(null);}}
          onClick={e=>show(e.target)}
          onFocus={e=>{
            const cell = e.target;
            scroll.current?.querySelector("button[tabindex='0']")?.setAttribute("tabindex","-1");
            cell.tabIndex=0;
            if(cell.matches(":focus-visible")) show(cell);
          }}
          onBlur={()=>setTip(null)}
          onKeyDown={e=>{
            if (!(e.target instanceof HTMLButtonElement) || !Object.hasOwn(moves,e.key)) return;
            e.preventDefault();
            const i = Number(e.target.dataset.day)+moves[e.key];
            const cell = scroll.current?.querySelector<HTMLButtonElement>('[data-day="'+i+'"]');
            if (!cell) return;
            cell.focus({preventScroll:true});
            cell.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});
            requestAnimationFrame(()=>requestAnimationFrame(()=>{if (document.activeElement===cell) show(cell);}));
          }}>
          <Cells data={data} offset={offset}/>
        </div>
      </div>
    </div>
    {tip && <div className="gh-tip" role="tooltip" style={{left:tip.left,top:tip.top}}>
      <strong>{tip.label}</strong>{tip.date}
    </div>}
    <div className="gh-legend" aria-hidden="true">Less {Array.from({length:5},(_,i)=>
      <i key={i} style={{backgroundColor:"var(--l"+i+")"}}/>)} More</div>
    <ul className="gh-stats" aria-label="Statistics for selected period">{metrics.map(([n,label])=>
      <li key={label}><strong>{n}</strong> {label}</li>)}</ul>
  </>;
});
