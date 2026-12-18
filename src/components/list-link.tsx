"use client";

import Link from "next/link";
import {useLayoutEffect,type ReactNode} from "react";

// A short destination can clamp browser restoration before the longer list mounts.
// Record only the departing list entry. Preserve Next's history state and hash.
function remember(mayuList:{url:string;href:string;top:number}|null){
  // Omitting the URL avoids triggering a competing navigation after a hash jump.
  if(!history.state) return;
  try {history.replaceState({...history.state,mayuList},"");}
  catch { /* The browser can still handle restoration on its own. */ }
}

export function ListLink({href,className,children}:{href:string;className:string;children:ReactNode}){
  useLayoutEffect(()=>{
    const saved=history.state?.mayuList;
    if(saved?.href!==href||saved.url!==location.href||!Number.isFinite(saved.top)) return;
    const frame=requestAnimationFrame(()=>{
      if(location.href!==saved.url) return;
      remember(null);
      if(Math.abs(scrollY-saved.top)>1){
        window.scrollTo({top:saved.top,behavior:"instant"});
      }
    });
    return ()=>cancelAnimationFrame(frame);
  },[href]);

  return <Link href={href} className={className} onNavigate={()=>{
    remember({url:location.href,href,top:scrollY});
  }}>{children}</Link>;
}
