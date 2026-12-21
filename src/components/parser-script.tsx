"use client";

import {useSyncExternalStore} from "react";

const subscribe=()=>()=>{};
const client=()=>false;
const server=()=>true;

// Keep parser-time scripts in the initial HTML and matching hydration pass.
// Client-side navigation already has React running and needs neither bootstrap.
export function ParserScript({code}:{code:string}) {
  const initial=useSyncExternalStore(subscribe,client,server);
  return initial ? <script dangerouslySetInnerHTML={{__html:code}}/> : null;
}
