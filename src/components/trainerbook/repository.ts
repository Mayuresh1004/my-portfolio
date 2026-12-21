import "server-only";
import {createClient} from "@supabase/supabase-js";
import {size,type Entry,type Draft} from "./model";

import {signingConfig} from "./signing-config";

const {url,key,...config}=signingConfig(process.env);
export const {mock,secret,salt,hostname,source,minutes,daily,enabled}=config;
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
