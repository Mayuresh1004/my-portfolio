import {ParserScript} from "@/components/parser-script";
import {getImageProps} from "next/image";
import {HeroWorkspace} from "./workspace/hero-workspace";
import {art,workspaceAssets,scene,sizes,storageKey} from "./workspace/config";

// Start just the preferred responsive image while the client bundle loads.
// The only interpolated values are static build-time configuration.
const {props}=getImageProps({src:art("dark",true),alt:"",fill:true,sizes});
const warm=JSON.stringify(props.srcSet ?? "");
const preload=`(()=>{
  const theme=document.documentElement.dataset.theme==="light"?"light":"dark";
  const key="${storageKey}-"+theme;
  let on=theme==="dark";
  try {
    const saved=localStorage.getItem(key) ?? (on?localStorage.getItem("${storageKey}"):null);
    if (saved==="on" || saved==="off") on=saved==="on";
  } catch {}
  const assets=${JSON.stringify(workspaceAssets)};
  const path=assets[theme][on || !${scene.enabled.lamp}?"on":"off"];
  const srcset=${warm}.replaceAll(encodeURIComponent(assets.dark.on),encodeURIComponent(path));
  const image=new Image();
  image.fetchPriority="high";
  image.sizes=${JSON.stringify(sizes)};
  image.srcset=srcset;
})()`;

export function HeroBanner() {
  return <>
    <ParserScript code={preload}/>
    <HeroWorkspace/>
  </>;
}
