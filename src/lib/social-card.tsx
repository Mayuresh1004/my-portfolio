import "server-only";
import {readFile} from "node:fs/promises";
import {ImageResponse} from "next/og";
import {site} from "@/config/site";

function shorten(value:string,max:number) {
  const chars=Array.from(value.trim());
  return chars.length<=max ? value : chars.slice(0,max-1).join("").trimEnd()+"…";
}

export async function socialCard(title:string,caption:string,section:string,retro=false) {
  const art=await readFile("public/images/workspace/hero-lamp-on.png").catch(()=>null);
  const trainer=retro ? await readFile("public/sprites/trainers/red.png").catch(()=>null) : null;
  const accent=retro?"#84e8cf":"#ffca53";
  const heading=shorten(title,88);
  const size=heading.length>52?40:heading.length>24?52:heading.length>14?66:82;
  return new ImageResponse(
    <div style={{display:"flex",flexDirection:"column",width:"100%",height:"100%",
      background:"#0d0e12",color:"#fafafa",padding:"38px 58px 42px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:26}}>
        <span style={{color:accent}}>{">_  "+site.brand}</span>
        <span style={{color:"#cccdd5"}}>{shorten(section,42)}</span>
      </div>
      <div style={{display:"flex",position:"relative",height:260,marginTop:26,overflow:"hidden",background:"#222e40",
        border:retro?"5px solid "+accent:"1px solid #383b46",borderRadius:retro?2:16,alignItems:"center"}}>
        {art ? /* eslint-disable-next-line @next/next/no-img-element */
          <img width={1084} height={368} alt="" src={"data:image/png;base64,"+art.toString("base64")}/> :
          <span style={{marginLeft:50,fontSize:70,color:accent}}>{site.brand}</span>}
        {trainer && <div style={{display:"flex",position:"absolute",right:36,top:28,
          background:"#102a30",border:"4px solid #cee5dd",padding:9}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img width={160} height={160} alt="" src={"data:image/png;base64,"+trainer.toString("base64")}/>
        </div>}
      </div>
      <div style={{display:"flex",flex:1,alignItems:"center",fontSize:size,lineHeight:1.12,
        letterSpacing:-1.5,wordBreak:"break-all",lineClamp:3}}>{heading}</div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:28}}>
        <span style={{color:"#dadbe3"}}>{caption}</span>
        <span style={{color:accent}}>{new URL(site.domain).hostname}</span>
      </div>
    </div>,{width:1200,height:630});
}
