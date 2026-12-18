import species from "../../data/pokemon.json" with {type:"json"};
import {z} from "zod/v3";

export const popular=[25,133,448,6,1,7,94,143,149,151,150,658,472,445,376,282,197,700,196,359,384,257,254,258];
export const themes=["Sapphire","Ruby","Emerald","Amethyst","Obsidian","Gold"] as const;
export const avatars=["ethan", "lyra", "brendan", "may", "lucas", "dawn", "hilbert", "hilda", "nate", "rosa", "calem", "serena"] as const;
export type Draft={name:string;avatar:typeof avatars[number];partner:number;theme:typeof themes[number];message:string};
export const trainerName=(id:Entry["avatar"])=>id[0].toUpperCase()+id.slice(1);
export type Entry=Omit<Draft,"avatar"> & {avatar:Draft["avatar"]|"red";owner?:boolean;id:number|null;createdAt:string};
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

const unsafe=/[\p{Cc}\p{Cs}\p{Bidi_Control}\u200b\ufeff]/u;
export const nameSchema=z.string().max(24).refine(s=>!unsafe.test(s))
  .transform(s=>s.trim().replace(/\s+/gu," ")||anonymous);
export const draftSchema=z.object({
  name:nameSchema.optional().default(""),
  avatar:z.enum(avatars),
  partner:z.number().int().refine(id=>byId.has(id)),
  theme:z.enum(themes),
  message:z.string().max(280).transform(s=>s.replace(/\r\n/g,"\n").trim())
    .refine(s=>/[^\s\p{Cf}]/u.test(s)&&!unsafe.test(s.replaceAll("\n",""))&&!/\n[^\S\n]*\n\s*\n/u.test(s))
}).strict();
export const submission=draftSchema.extend({
  website:z.literal(""),request:z.string().uuid(),token:z.string().min(1).max(2048)
});
export const size=12;
export function pageNumber(raw:unknown){
  return typeof raw==="string"&&/^[1-9]\d{0,7}$/.test(raw)?Number(raw):1;
}

export const trainerId=(id:number|null)=>id===null?"----":String(id).padStart(4,"0");
export const invite=(page:number,rows:Entry[])=>page===1&&rows.length===1&&rows[0].owner===true;
export function remaining(until:number,now:number){
  const seconds=Math.ceil((until-now)/1000);
  if(!Number.isFinite(seconds)||seconds<=0||seconds>86400) return "";
  if(seconds>=3600) return Math.floor(seconds/3600)+"h "+Math.floor(seconds%3600/60)+"m";
  return Math.floor(seconds/60)+"m "+seconds%60+"s";
}
