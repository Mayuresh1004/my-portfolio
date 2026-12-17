export const config={automatic:true,key:"mayulabs-intro-seen-v1",limit:5000};

declare global {
  interface Window { releaseTrainerCover?:()=>void }
}

// Parser runs this after the closed dialog and before the navbar. A temporary
// stylesheet leaves React's server markup intact, including the open attribute.
export const startup=`(()=>{
  try {
    const dialog=document.querySelector(".trainer-intro");
    const key=${JSON.stringify(config.key)};
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    if(!${config.automatic} || location.pathname!=="/" || location.hash || scrollY ||
      document.hidden || motion.matches || sessionStorage.getItem(key) ||
      !dialog?.showModal || !dialog.animate || !dialog.getAnimations) return;
    const skip=dialog.querySelector("button");
    const sheet=document.createElement("style");
    sheet.textContent="html{overflow:hidden}.trainer-intro:not([open]){display:grid;z-index:2147483647;background:var(--bg)}.trainer-intro .dex-device{display:none}";
    const controller=new AbortController();
    const options={signal:controller.signal};
    const timeout=setTimeout(release,${config.limit});
    function release(){
      clearTimeout(timeout);
      controller.abort();
      sheet.remove();
      delete window.releaseTrainerCover;
    }
    function dismiss(){
      release();
      try {sessionStorage.setItem(key,"1")} catch {}
    }
    skip.addEventListener("click",dismiss,options);
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape") dismiss();
      if(event.key==="Tab"){event.preventDefault();skip.focus({preventScroll:true})}
    },options);
    window.addEventListener("pagehide",release,options);
    motion.addEventListener("change",release,options);
    window.releaseTrainerCover=release;
    document.head.append(sheet);
  } catch {window.releaseTrainerCover?.()}
})()`;
