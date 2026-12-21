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
  const source=env.TRAINERBOOK_IP_SOURCE;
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
    (source==="nginx"||(dev&&source==="local")) &&
    (dev||(/^[a-z0-9.-]+$/.test(hostname)&&!dummy.test(secret)&&!dummy.test(site)))
  );
  return {mock,url,key,secret,salt,hostname,source,minutes,daily,enabled};
}
