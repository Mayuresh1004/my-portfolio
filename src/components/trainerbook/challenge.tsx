import {useEffect,useRef,useState} from "react";

type Widget={render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
declare global {interface Window {turnstile?:Widget}}

export function Challenge({change,retry}:{change:(s:string)=>void;retry:()=>void}){
  const host=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    let id:string|undefined;
    let script:HTMLScriptElement|undefined;
    const fail=()=>{if(active){change("");setFailed(true);}};
    const timeout=setTimeout(fail,15000);
    function render(){
      if(!active||!host.current) return;
      clearTimeout(timeout);
      const api=window.turnstile;
      if(!api) return fail();
      try {
        id=api.render(host.current,{
          sitekey:process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,theme:document.documentElement.dataset.theme==="light"?"light":"dark",action:"trainerbook",
          size:host.current.clientWidth<300?"compact":"flexible",
          callback:(token:string)=>{if(active){setReady(true);setFailed(false);change(token);}},
          "expired-callback":fail,"error-callback":fail,"timeout-callback":fail
        });
      } catch {fail();}
    }
    if(window.turnstile) queueMicrotask(render);
    else {
      script=document.createElement("script");
      script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.onload=render;
      script.onerror=fail;
      document.head.append(script);
    }
    return ()=>{
      active=false;
      clearTimeout(timeout);
      if(id!==undefined) window.turnstile?.remove(id);
      if(!window.turnstile) script?.remove();
    };
  },[change]);
  return <>
    {!ready&&!failed&&<small role="status">Waiting for verification…</small>}
    <div ref={host} className="tb-captcha" style={{minHeight:70}}/>
    {failed&&<p role="alert">Verification unavailable. <button type="button" onClick={retry}>Try again</button></p>}
  </>;
}
