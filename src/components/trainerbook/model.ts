import species from "@/data/pokemon.json";

export const popular=[25,133,448,6,1,7,94,143,149,151,150,658,472,445,376,282,197,700,196,359,384,257,254,258];
export const themes=["Sapphire","Ruby","Emerald","Amethyst","Obsidian","Gold"] as const;
export const avatars=["ethan", "lyra", "brendan", "may", "lucas", "dawn", "hilbert", "hilda", "nate", "rosa", "calem", "serena"] as const;
export type Draft={name:string;avatar:typeof avatars[number];partner:number;theme:typeof themes[number];message:string};
export const trainerName=(id:Draft["avatar"])=>id[0].toUpperCase()+id.slice(1);
export type Entry=Draft & {id:number|null;createdAt:string};
export const defaults:Draft={name:"",avatar:"ethan",partner:25,theme:"Sapphire",message:""};
export const anonymous="Anonymous Trainer";
export const byId=new Map(species.map(p=>[p.id,p]));
export const all=species;
export const sprite=(id:number)=>popular.includes(id)?"/sprites/pokemon/"+id+".png":
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/"+id+".png";
const normalize=(value:string)=>value.normalize("NFD").toLowerCase().replace(/[^a-z0-9♀♂]/g,"");
export function search(text:string,onlyPopular:boolean){
  const q=text.trim();
  if(!q) return onlyPopular?popular.map(id=>byId.get(id)!):all;
  if(/^#?\d+$/.test(q)) return all.filter(p=>p.id===Number(q.replace("#","")));
  const token=normalize(q);
  return token?all.filter(p=>normalize(p.name).includes(token)||normalize(p.slug).includes(token)):[];
}
export function valid(entry:Draft){
  return entry&&typeof entry.name==="string"&&entry.name.length<=24&&typeof entry.message==="string"&&
    entry.message.trim().length>0&&entry.message.length<=280&&themes.includes(entry.theme)&&
    avatars.includes(entry.avatar)&&byId.has(entry.partner);
}
