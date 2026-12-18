import "server-only";
import {createClient} from "@supabase/supabase-js";
import {size,type Entry,type Draft} from "./model";

const dev=process.env.NODE_ENV==="development";
export const mock=dev&&process.env.TRAINERBOOK_MOCK==="true";
const url=process.env.SUPABASE_URL;
const key=process.env.SUPABASE_SECRET_KEY;
const site=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const secret=process.env.TURNSTILE_SECRET_KEY||"";
export const salt=process.env.TRAINERBOOK_RATE_LIMIT_SECRET||"";
export const hostname=process.env.TURNSTILE_HOSTNAME?.trim()||"";
export const source=process.env.TRAINERBOOK_IP_SOURCE;
function limit(raw:string|undefined,max:number){
  const n=Number(raw||5);
  return Number.isInteger(n)&&n>=1&&n<=max?n:0;
}
export const minutes=limit(process.env.TRAINERBOOK_MINUTES,1440);
export const daily=limit(process.env.TRAINERBOOK_DAILY,1000);
const dummy=/^[123]x0{10}/;
export const enabled=mock||Boolean(site&&secret&&salt.length>=32&&minutes&&daily&&
  (source==="nginx"||(dev&&source==="local"))&&
  (dev||(hostname&&!dummy.test(secret)&&!dummy.test(site))));
export function database(){
  if(!url||!key||!/^https:\/\//.test(url)) throw Error("Unavailable");
  return createClient(url,key,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store",signal:AbortSignal.timeout(8000)})}
  });
}
type Row={id:number;name:string;trainer_avatar:Entry["avatar"];pokemon_id:number;
  card_theme:Draft["theme"];message:string;created_at:string;is_owner:boolean};
export function card(row:Row):Entry{
  return {id:row.id,name:row.name,avatar:row.trainer_avatar,partner:row.pokemon_id,
    theme:row.card_theme,message:row.message,createdAt:row.created_at,owner:row.is_owner};
}
export async function readPage(page:number){
  const start=(page-1)*size;
  try {
    if(mock) return {rows:[],count:0};
    const {data,count,error}=await database().from("trainerbook_entries")
      .select("id,name,trainer_avatar,pokemon_id,card_theme,message,created_at,is_owner",{count:"exact"})
      .eq("is_hidden",false).order("is_owner",{ascending:false})
      .order("created_at",{ascending:false}).order("id",{ascending:false}).range(start,start+size-1);
    if(error?.code==="PGRST103"&&page>1) return {rows:[],count:0};
    if(error||count===null||!data) return null;
    return {rows:data.map(card),count};
  } catch {return null;}
}
