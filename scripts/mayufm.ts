import {spawnSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {join} from "node:path";
import {tracks,type Catalog} from "../src/components/mayufm/tracks";

// Next evaluates this at dev startup and build time. Only IDs and durations
// reach the browser. ffprobe is optional on machines without FFmpeg.
export function musicCatalog():Catalog {
  const catalog:Catalog={unavailable:[],missingArt:[],durations:{}};
  const root=join(process.cwd(),"public");
  const directory=join(root,"audio/music");
  const known=new Set(tracks.map(t=>t.id+".mp3"));
  const hashes=new Map<string,string>();
  const files=statSync(directory,{throwIfNoEntry:false})?.isDirectory()?readdirSync(directory):[];
  const unexpected=files.filter(file=>!known.has(file));
  if(unexpected.length) console.warn("MayuFM unexpected files",unexpected);
  let probe=true;
  for(const track of tracks){
    const {id}=track;
    const art=statSync(join(root,track.artwork),{throwIfNoEntry:false});
    if(!art?.isFile()||!art.size) catalog.missingArt.push(id);
    const path=join(root,track.src);
    const file=statSync(path,{throwIfNoEntry:false});
    if(!files.includes(id+".mp3")||!file?.isFile()||!file.size){
      catalog.unavailable.push(id);
      continue;
    }
    const hash=createHash("sha256").update(readFileSync(path)).digest("hex");
    if(hashes.has(hash)) console.warn("MayuFM duplicate recording",hashes.get(hash),id);
    hashes.set(hash,id);
    if(!probe) continue;
    const result=spawnSync("ffprobe",["-v","error","-select_streams","a:0","-show_entries",
      "stream=codec_name:format=duration:format_tags=title","-of","json",path],{encoding:"utf8",timeout:8000});
    if(result.error){probe=false;continue;}
    try {
      const data=JSON.parse(result.stdout);
      const duration=Number(data.format?.duration);
      if(result.status!==0||data.streams?.[0]?.codec_name!=="mp3"||!Number.isFinite(duration)||duration<=0){
        catalog.unavailable.push(id);
        continue;
      }
      catalog.durations[id]=duration;
      const title=String(data.format?.tags?.title??"");
      if((track.version==="Original"&&/lo[- ]?fi/i.test(title))||
        (track.version==="Lo-fi"&&/original soundtrack/i.test(title))) console.warn("MayuFM check version",id,title);
    } catch {catalog.unavailable.push(id);}
  }
  if(catalog.unavailable.length) console.warn("MayuFM unavailable",catalog.unavailable.join(", "));
  return catalog;
}
