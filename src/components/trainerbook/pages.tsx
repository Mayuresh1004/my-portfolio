import {ChevronLeft,ChevronRight} from "lucide-react";
export function Pages({page,count,change}:{page:number;count:number;change:(n:number)=>void}){
  if(count<=1) return null;
  const numbers=Array.from({length:count},(_,i)=>i+1).filter(i=>i===1||i===count||Math.abs(i-page)<=1);
  return <div className="tb-pages" role="group" aria-label="Pages">
    <button type="button" disabled={page===1} aria-label="Previous page" onClick={()=>change(page-1)}><ChevronLeft size={17}/></button>
    {numbers.map((n,i)=><span key={n}>{n-numbers[i-1]>1&&<span>…</span>}
      <button type="button" aria-current={n===page?"page":undefined} onClick={()=>change(n)}>{n}</button></span>)}
    <button type="button" disabled={page===count} aria-label="Next page" onClick={()=>change(page+1)}><ChevronRight size={17}/></button>
  </div>;
}
