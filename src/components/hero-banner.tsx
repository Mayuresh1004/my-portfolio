import Image from "next/image";
import {site} from "@/config/site";

export function HeroBanner() {
  return <div className="scene relative overflow-hidden rounded-[10px]">
    <Image src={site.banner} alt={site.alt} fill preload
      className="object-cover" sizes="(max-width: 639px) 148vw, (max-width: 968px) calc(100vw - 48px), 920px"/>
  </div>;
}
