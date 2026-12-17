import {anonymous,avatars,popular,valid,type Draft,type Entry} from "./model";

const key="mayulabs-trainerbook-preview-v1";
export const examples:Entry[]=process.env.NODE_ENV==="development"?[
  ["Aarav","Came for the projects, stayed for MayuFM."],
  ["Riya","The rain on your window feels like home."],
  ["Kai","That intro took me back to my first game!"],
  ["Neha","Loved your write-up on Linux namespaces."],
  [anonymous,"I left the lamp on for the next visitor."],
  ["Sana","I kept my first save file on a tiny cartridge for years. The battery gave out long ago, but I can still remember every member of my team. Thanks for bringing that feeling back."],
  ["Ira","Hello from Pune!\nGood luck with Go."],
  ["Dev","One more cup of coffee before the next deployment."],
  ["Ashwin","The little companion fell asleep beside my cursor."],
  ["Mei","Saving a spot for my favourite partner."],
].map(([name,message],i)=>({id:27-i,name,message,avatar:avatars[i],partner:popular[i],
  theme:(["Sapphire","Emerald","Amethyst","Obsidian","Ruby","Gold"] as const)[i%6],
  createdAt:new Date(Date.UTC(2026,11,18-i)).toISOString()})):[];
// Keep earlier browser previews readable after the placeholder keys changed.
const legacy=["Classic","Explorer","Hiker","Researcher","Ace","Camper","Ranger","Backpacker","Skater","Scholar","Scout","Artist"];
function migrate(entry:Entry){
  const index=legacy.indexOf(entry?.avatar);
  return index<0?entry:{...entry,avatar:avatars[index]};
}
let memory:Entry[]=[];
export const repository={
  list(){
    try {
      const rows:Entry[]=JSON.parse(localStorage.getItem(key)??"[]");
      if(Array.isArray(rows)) memory=rows.map(migrate).filter(e=>valid(e)&&e.id===null&&Number.isFinite(Date.parse(e.createdAt)));
    } catch { /* Keep the in-memory preview when storage is blocked. */ }
    return memory;
  },
  add(draft:Draft){
    if(!valid(draft)) throw Error("Check your name and message.");
    const entry:Entry={...draft,name:draft.name.trim()||anonymous,id:null,createdAt:new Date().toISOString()};
    memory=[entry,...memory];
    try {localStorage.setItem(key,JSON.stringify(memory));return {entries:memory,saved:true};}
    catch {return {entries:memory,saved:false};}
  },
};
