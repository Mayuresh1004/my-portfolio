import { readFileSync, existsSync } from "node:fs";
import { imageSize } from "image-size";

// Run from next.config only. PMD animation durations are in 60 Hz ticks.
export function companionManifest() {
  const dir = ["sprites","sprites/companion","assets/sprites/companion","assets/companion"]
    .find(path => existsSync("public/"+path+"/AnimData.xml"));
  if (!dir) return {};
  const root = "public/"+dir+"/";
  const xml = readFileSync(root+"AnimData.xml","utf8");
  const result:Record<string,unknown> = {};
  const run = "public/assets/sprites/pikachu.gif";
  if (existsSync(run)) {
    try {
      const {type,width,height}=imageSize(readFileSync(run));
      if (type==="gif" && width && height) {
        result.Run={src:"/assets/sprites/pikachu.gif",w:width,h:height,rows:1,ticks:[1]};
      }
    } catch { console.warn("Skipping invalid running GIF"); }
  }
  for (const [block] of xml.matchAll(/<Anim>[^]*?<\/Anim>/g)) {
    const field = (key:string) => block.match(new RegExp("<"+key+">([^<]+)</"+key+">"))?.[1].trim();
    const name = field("Name");
    if (!name || !["Walk","Idle","Sleep","Wake","LookUp","Nod","Sit","Eat","Hop","DeepBreath"].includes(name)) continue;
    const file = name+"-Anim.png";
    try {
      const {width,height,type} = imageSize(readFileSync(root+file));
      const w = Number(field("FrameWidth")), h = Number(field("FrameHeight"));
      const ticks = Array.from(block.matchAll(/<Duration>\s*(\d+)\s*<\/Duration>/g), m=>Number(m[1]));
      const rows = height/h;
      if (type!=="png" || !(w>0 && h>0) || width!==ticks.length*w || ticks.includes(0)
          || ![1,8].includes(rows) || (name==="Walk" && rows!==8)) throw Error();
      result[name] = {src:"/"+dir+"/"+file,w,h,rows,ticks};
    } catch { console.warn("Skipping missing or invalid companion sheet",file); }
  }
  return result;
}
