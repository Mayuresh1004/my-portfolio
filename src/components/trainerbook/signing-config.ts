import {isIP} from "node:net";

type Environment=Readonly<Record<string,string|undefined>>;

function trustedSource(env:Environment) {
  const source=env.TRAINERBOOK_IP_SOURCE;
  // Vercel previews and local emulation must never enable production signing.
  if(env.VERCEL==="1"){
    return source==="vercel" && env.NODE_ENV==="production" &&
      env.VERCEL_ENV==="production" ? source : undefined;
  }
  if(source==="nginx" || (source==="local" && env.NODE_ENV==="development")) return source;
}

export function clientIP(env:Environment,headers:Pick<Headers,"get">) {
  const source=trustedSource(env);
  if(!source) return null;
  if(source==="local") return "127.0.0.1";
  // Read exactly one ingress-owned value. Never fall back to a forwarding chain.
  const ip=headers.get(source==="vercel"?"x-vercel-forwarded-for":"x-real-ip");
  if(!ip || ip.includes("%") || !isIP(ip)) return null;
  if(source==="nginx" || isIP(ip)===4) return ip;
  // Canonical IPv6 keeps equivalent spellings in one rate-limit bucket.
  const canonical=new URL("http://["+ip+"]/").hostname.slice(1,-1);
  const mapped=/^::ffff:([a-f0-9]+):([a-f0-9]+)$/.exec(canonical);
  if(!mapped) return canonical;
  const high=parseInt(mapped[1],16),low=parseInt(mapped[2],16);
  return [high>>>8,high&255,low>>>8,low&255].join(".");
}

// Pure configuration checks. Only the server-only repository supplies real values.
export function signingConfig(env:Readonly<Record<string,string|undefined>>) {
  const dev=env.NODE_ENV==="development";
  const mock=dev && env.TRAINERBOOK_MOCK==="true";
  const url=env.SUPABASE_URL?.trim();
  const key=env.SUPABASE_SECRET_KEY?.trim();
  const site=env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const secret=env.TURNSTILE_SECRET_KEY?.trim() || "";
  const salt=env.TRAINERBOOK_RATE_LIMIT_SECRET || "";
  const hostname=env.TURNSTILE_HOSTNAME?.trim().toLowerCase() || "";
  const source=trustedSource(env);
  function limit(raw:string|undefined,max:number){
    const n=Number(raw||5);
    return Number.isInteger(n)&&n>=1&&n<=max?n:0;
  }
  const minutes=limit(env.TRAINERBOOK_MINUTES,1440);
  const daily=limit(env.TRAINERBOOK_DAILY,1000);
  const dummy=/^[123]x0{10}/;
  const enabled=mock||Boolean(
    url && URL.canParse(url) && url.startsWith("https://") && key &&
    site && secret && salt.trim().length>=32 && minutes && daily &&
    source &&
    (dev||(/^[a-z0-9.-]+$/.test(hostname)&&!dummy.test(secret)&&!dummy.test(site)))
  );
  return {mock,url,key,secret,salt,hostname,source,minutes,daily,enabled};
}
