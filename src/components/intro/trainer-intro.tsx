"use client";

import Image from "next/image";
import {useLayoutEffect,useRef} from "react";
import {site} from "@/config/site";
import {Hardware} from "./hardware";
import {connectIntro,trainer} from "./timeline";
import "./intro.css";

export function TrainerIntro(){
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>connectIntro(ref.current!),[]);
  return <dialog ref={ref} className="trainer-intro" aria-label="Trainer introduction">
    <div className="dex-shade"/>
    <div className="dex-device">
      <div className="dex-glass"/>
      <Hardware/>
      <div className="dex-seam"/>
      <div className="dex-lens"><i/></div>
      <div className="dex-portrait">
        <Image src={site.avatar} alt="" width={128} height={128} unoptimized loading="eager"/>
        <div className="dex-frame"><i/><i/><i/><i/></div>
        <div className="dex-sweep"><i/></div>
      </div>
      <div className="dex-readout">
        <span className="dex-scan" aria-hidden="true">SCANNING TRAINER...</span>
        <span className="dex-search" aria-hidden="true">SEARCHING DATABASE...</span>
        <strong>✓ TRAINER FOUND!</strong>
        <dl>{Object.entries(trainer).map(([key,value])=>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>
    <button type="button" className="dex-skip">Skip intro <span aria-hidden="true">→</span></button>
  </dialog>;
}
