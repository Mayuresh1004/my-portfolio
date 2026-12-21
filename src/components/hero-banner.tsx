import {ParserScript} from "@/components/parser-script";
import {getImageProps} from "next/image";
import {HeroWorkspace} from "./workspace/hero-workspace";
import {art,scene,sizes,storageKey} from "./workspace/config";

// Start just the preferred responsive image while the client bundle loads.
// The only interpolated values are static build-time configuration.
const {props}=getImageProps({src:art(true),alt:"",fill:true,sizes});
const warm=JSON.stringify(props.srcSet ?? "");
const preload=`(()=>{
  let srcset=${warm};
  try {
    if (${scene.enabled.lamp} && localStorage.getItem("${storageKey}")==="off")
      srcset=srcset.replaceAll("lamp-on.png","lamp-off.png");
  } catch {}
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
