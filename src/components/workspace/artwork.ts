import {getImageProps} from "next/image";
import {art,scene,sizes,storageKey,type Theme} from "./config";
import {site} from "@/config/site";

export const currentTheme=():Theme=>document.documentElement.dataset.theme==="light"?"light":"dark";
const memory:Partial<Record<Theme,boolean>>={};

export function saveLamp(theme:Theme,on:boolean){
  try {
    localStorage.setItem(storageKey+"-"+theme,on?"on":"off");
    delete memory[theme];
  } catch { memory[theme]=on; }
}

export function lamp(theme:Theme){
  if(!scene.enabled.lamp) return true;
  if(memory[theme]!==undefined) return memory[theme];
  try {
    const value=localStorage.getItem(storageKey+"-"+theme);
    if(value==="on" || value==="off") return value==="on";
    if(theme==="dark"){
      const legacy=localStorage.getItem(storageKey);
      if(legacy==="on" || legacy==="off") return legacy==="on";
    }
  } catch { /* Tab only. */ }
  return theme==="dark";
}

export function migrateLamp(){
  try {
    const legacy=localStorage.getItem(storageKey);
    if(!localStorage.getItem(storageKey+"-dark") && (legacy==="on" || legacy==="off"))
      saveLamp("dark",legacy==="on");
  } catch { /* No persistent storage. */ }
}

// Move the decoded element itself into the snapshot, avoiding another decode.
export function loadArt(theme:Theme,on:boolean,priority:"high"|"low",fallback=false){
  const image=new Image();
  image.alt="";
  const {props}=getImageProps({src:fallback?site.banner:art(theme,on),alt:"",fill:true,sizes});
  image.fetchPriority=priority;
  image.sizes=sizes;
  image.srcset=props.srcSet ?? "";
  image.src=props.src;
  let decoded=false;
  const ready=image.decode().then(()=>{
    decoded=true;
    return true;
  },()=>false);
  return {theme,on,image,ready,get decoded(){return decoded;}};
}
