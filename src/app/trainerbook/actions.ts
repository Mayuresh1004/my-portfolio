"use server";
import {headers} from "next/headers";
import {createHmac} from "node:crypto";
import {isIP} from "node:net";
import {revalidatePath} from "next/cache";
import {submission,type Entry} from "@/components/trainerbook/model";
import {verify} from "@/components/trainerbook/verification";
import {card,database,enabled,hostname,secret,salt,source,minutes,daily,mock} from "@/components/trainerbook/repository";

const unavailable="Couldn't reach Trainerbook. Please try again.";
export async function createTrainerEntry(input:unknown):Promise<{entry:Entry}|{error:string}>{
  if(!enabled) return {error:unavailable};
  const parsed=submission.safeParse(input);
  if(!parsed.success) return {error:"Please check your trainer details."};
  const {token,request,name,avatar,partner,theme,message}=parsed.data;
  if(mock) return {entry:{name,avatar,partner,theme,message,id:null,createdAt:new Date().toISOString()}};
  try {
    if(!await verify(token,secret,hostname)) return {error:"Verification expired. Please try again."};
    // Only use a single address overwritten by our ingress. Never parse X-Forwarded-For.
    const ip=source==="local"?"127.0.0.1":(await headers()).get("x-real-ip");
    if(!ip||!isIP(ip)) return {error:unavailable};
    const hash=createHmac("sha256",salt).update(ip).digest("hex");
    const {data,error,status}=await database().rpc("sign_trainerbook",{
      p_hash:hash,p_request:request,p_name:name,p_avatar:avatar,p_partner:partner,
      p_theme:theme,p_message:message,p_minutes:minutes,p_daily:daily
    });
    if(error||!data) return {error:status===0?unavailable:"Something went wrong while signing your card."};
    if(data==="daily") return {error:"You've reached today's signing limit."};
    if(data==="recent") return {error:"You've signed recently. Try again in a few minutes."};
    revalidatePath("/trainerbook");
    return {entry:card(data)};
  } catch {return {error:unavailable};}
}
