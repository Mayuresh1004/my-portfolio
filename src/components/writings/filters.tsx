"use client";
import {useState, type ReactNode} from "react";

type Entry = {slug:string; year:string; category:string; row:ReactNode};
export function Filters({entries}:{entries:Entry[]}) {
  const [active,setActive] = useState("");
  const choices = ["",...new Set(entries.map(e=>e.category))];
  const groups = new Map<string,Entry[]>();
  for (const entry of entries) {
    if (active && active!==entry.category) continue;
    if (!groups.has(entry.year)) groups.set(entry.year,[]);
    groups.get(entry.year)!.push(entry);
  }
  return <>
    <div className="filters" role="group" aria-label="Filter writings">
      {choices.map(category=><button key={category} aria-pressed={active===category}
        onClick={()=>setActive(category)}>{category || "All"}</button>)}
    </div>
    <div key={active} className="writing-results">{Array.from(groups,([year,items])=>
      <section key={year}><h2>{year}</h2>{items.map(item=>item.row)}</section>)}</div>
  </>;
}
