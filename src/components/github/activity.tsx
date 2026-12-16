"use client";

import Image from "next/image";
import { ChevronDown, Github } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { themes } from "@/data/github-themes";
import { yearOf, type Calendar } from "@/lib/github/calendar";
import { Tooltip } from "../tooltip";
import { Grid } from "./grid";

const key = "mayulabs-github-theme";
type Props = {initial:Calendar|null; sprites:string[]; login:string};

function Companion({theme,sprites}:{theme:typeof themes[number]; sprites:string[]}) {
  if (sprites.includes(theme.id)) return <Image className="gh-buddy" alt="" width={36} height={36} src={theme.sprite} unoptimized/>;
  return <svg className="gh-buddy" aria-hidden="true" viewBox="0 0 18 18" shapeRendering="crispEdges">
    <path fill="var(--l2)" d="M2 8h14v7h-2v2h-4v-2H8v2H4v-2H2z"/>
    <path fill="var(--l4)" d="M2 3h2v1h2v2h6V4h2V3h2v10h-2v2H4v-2H2z"/>
    <path fill="#151519" d="M5 8h2v3H5zm6 0h2v3h-2zm-3 4h2v1H8z"/>
    <path fill="#fff" d="M5 8h1v1H5zm6 0h1v1h-1zM3 6h2v1H3z"/>
    <path fill="var(--l3)" d="M3 11h3v1H3zm9 0h3v1h-3z"/>
  </svg>;
}

export function Activity({initial,sprites,login}:Props) {
  const [theme,setTheme] = useState(themes[0]);
  const [data,setData] = useState(initial);
  const [period,setPeriod] = useState("rolling");
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(!initial);
  const selected = useRef("rolling");
  const cache = useRef(new Map<string,{data:Calendar;expires:number}>());
  const pending = useRef(new Map<string,Promise<Calendar>>());
  useLayoutEffect(()=>{
    if (initial) cache.current.set("rolling",{data:initial,expires:Date.now()+3600000});
    try {
      const saved = localStorage.getItem(key);
      if (saved) queueMicrotask(()=>setTheme(themes.find(t=>t.id===saved) ?? themes[0]));
    } catch {}
  },[initial]);

  async function choose(value:string) {
    selected.current = value;
    setPeriod(value);
    setFailed(false);
    const saved = cache.current.get(value);
    if (saved && saved.expires>Date.now()) {
      setData(saved.data);
      setBusy(false);
      return;
    }
    setBusy(true);
    let request = pending.current.get(value);
    if (!request) {
      request = fetch("/api/github/contributions?year="+value).then(async res=>{
        if (!res.ok) throw Error();
        const result:Calendar = await res.json();
        cache.current.set(value,{data:result,expires:Date.now()+(result.historical?24:1)*3600000});
        return result;
      }).finally(()=>pending.current.delete(value));
      pending.current.set(value,request);
    }
    try {
      const result = await request;
      if (selected.current===value) setData(result);
    } catch {
      if (selected.current===value) setFailed(true);
    } finally {
      if (selected.current===value) setBusy(false);
    }
  }

  const current = data ? yearOf(data.today) : 0;
  const years = data ? Array.from({length:current-data.first+1},(_,i)=>current-i) : [];
  const colors = Object.fromEntries(theme.colors.map((c,i)=>["--l"+i,c])) as CSSProperties;
  return <div style={colors}>
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <symbol id="activity-orb" viewBox="0 0 16 16">
        <path fill="#dddde5" d="M1 6h14v5h-2v2h-2v2H5v-2H3v-2H1z"/>
        <path fill="currentColor" d="M1 8V5h2V3h2V1h6v2h2v2h2v3z"/>
        <path fill="#141417" d="M1 7h4V5h6v2h4v2h-4v2H5V9H1z"/>
        <path fill="white" d="M7 7h2v2H7zM4 4h2v1H4z"/>
      </symbol>
    </svg>
    <div className="gh-head">
      <h2 id="activity-heading">GitHub Activity <Companion theme={theme} sprites={sprites}/></h2>
      <div className="gh-controls">
        <div className="gh-options" role="group" aria-label="Activity theme">
          {themes.map(t=><Tooltip key={t.id} label={t.name}>
            <button type="button" aria-label={t.name} aria-pressed={t===theme} style={{color:t.accent}}
              onClick={()=>{setTheme(t);try {localStorage.setItem(key,t.id);} catch {}}}>
              <svg aria-hidden="true" width="21" height="21" shapeRendering="crispEdges"><use href={t.selector}/></svg>
            </button>
          </Tooltip>)}
        </div>
        <label className="gh-year">
          <select aria-label="Contribution period" value={period} onChange={e=>choose(e.target.value)} disabled={!data}>
            <option value="rolling">Last 12 months</option>
            {years.map(y=><option key={y}>{y}</option>)}
          </select><ChevronDown size={14} aria-hidden="true"/>
        </label>
        <Tooltip label="View GitHub profile">
          <a href={"https://github.com/"+login} target="_blank" rel="noopener noreferrer" aria-label="View GitHub profile"><Github size={18}/></a>
        </Tooltip>
      </div>
    </div>
    <div role="status" className="gh-status">
      {failed && <>GitHub activity is temporarily unavailable. <button onClick={()=>choose(period)}>Retry</button></>}
      {busy && <span className="sr-only">Loading activity</span>}
    </div>
    {busy ? <div className="gh-placeholder"/> : !failed && data && <Grid key={data.period} data={data}/>}
  </div>;
}
