// All geometry is in the supplied, uncropped PNG's pixel coordinates.
export const scene = {
  width:2151, height:731, lamp:[470,352], mug:[512,565],
  lights:[[1654,559,"#ff6353",6.3],[1688,562,"#ffbf50",4.7],[1697,573,"#bdff55",7.2],
    [1658,617,"#aafc42",5.1],[1679,656,"#ff4940",8.3],[1722,664,"#ffbd57",5.6]],
  caret:[751,262],
  rain:{x:1106,y:0,width:1045,height:465, fps:22, count:44, smallCount:20,
    panes:"M1106 0H1398V156H1391V222H1398V404L1348 399L1320 367L1290 350L1255 335L1216 344V235L1106 232Z M1436 0H2151V461L1436 406Z"},
  enabled:{rain:true,steam:true,leds:true,caret:true,lamp:true},
} as const;

export const percentX=(x:number)=>100*x/scene.width+"%";
export const percentY=(y:number)=>100*y/scene.height+"%";

// Preserve the screens and glass. Feather the desktop into the unchanged rack.
const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2151 731" preserveAspectRatio="none">
<linearGradient id="fade"><stop offset=".61" stop-color="white"/><stop offset=".77" stop-color="white" stop-opacity="0"/></linearGradient>
<path fill="url(#fade)" fill-rule="evenodd" d="M0 0H1060V234H1215V415L2151 485V731H0Z
M555 228L887 241V432L555 462Z M905 243L1205 249V425L905 434Z"/></svg>`;
export const lightingMask='url("data:image/svg+xml,'+encodeURIComponent(mask)+'")';

export const storageKey="mayulabs-workspace-lamp";
export const sizes="(max-width:639px) calc(147vw - 47px), (max-width:968px) calc(100vw - 48px), 920px";
export const workspaceAssets = {
  dark:{on:"/images/workspace/hero-lamp-on.png",off:"/images/workspace/hero-lamp-off.png"},
  light:{on:"/images/workspace/hero-day-lamp-on.png",off:"/images/workspace/hero-day-lamp-off.png"},
} as const;
export type Theme=keyof typeof workspaceAssets;
export const art=(theme:Theme,on:boolean)=>workspaceAssets[theme][on?"on":"off"];
