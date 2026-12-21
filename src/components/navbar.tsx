"use client";
import { Companion } from "./companion/companion";
import {PlayerTrigger} from "./mayufm/radio";

import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {Menu, X} from "lucide-react";
import {useEffect,useRef,useState} from "react";
import {navigation,site} from "@/config/site";
import {Tooltip} from "./tooltip";
import {ThemeToggle} from "./theme-toggle";

export function Navbar() {
  const pathname = usePathname();
  const [open,setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open) return;
    const desktop=matchMedia("(min-width:640px)");
    const close=()=>setOpen(false);
    function outside(event:PointerEvent){
      if(event.target instanceof Node && !toggle.current?.closest("nav")?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown",outside,true);
    desktop.addEventListener("change",close);
    return ()=>{
      document.removeEventListener("pointerdown",outside,true);
      desktop.removeEventListener("change",close);
    };
  },[open]);
  return <header className="relative flex items-center justify-between">
    <Link className="brand flex items-center gap-2.5" href="/" onClick={()=>setOpen(false)}>
      <Image src={site.avatar} alt="" width={40} height={40} loading="eager"/>
      {site.brand}
    </Link>
    <nav aria-label="Main" className="flex items-center" onBlur={e=>{
      if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
    }} onKeyDown={e=>{
      if(open && e.key==="Escape"){e.preventDefault();setOpen(false);toggle.current?.focus()}
    }}>
      <Companion key={pathname} path={pathname}/>
      <PlayerTrigger home={pathname==="/"} onOpen={()=>setOpen(false)}/>
      <ThemeToggle/>
      <button ref={toggle} aria-label={open?"Close menu":"Open menu"} className="round toggle"
        aria-controls="links" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <Menu/><X/>
      </button>
      <div id="links" data-open={open}>
        {navigation.map(({label,href,available})=>available ?
          <Link aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined} className="work" href={href} key={label} onClick={()=>setOpen(false)}>{label}</Link> :
          <Tooltip key={label} label={label+" · Coming soon"}>
            <button aria-disabled="true" aria-label={label+" · Coming soon"}>{label}<small>Coming soon</small></button>
          </Tooltip>)}
      </div>
    </nav>
  </header>;
}
