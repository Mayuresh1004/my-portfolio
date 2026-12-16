import "server-only";
import {bounds, iso, normalize, type Calendar} from "./calendar";

export const login = process.env.GITHUB_USERNAME?.trim() || "Mayuresh1004";
const query = `query Activity($login:String!, $from:DateTime!, $to:DateTime!) {
  user(login:$login) { login createdAt
    contributionsCollection(from:$from,to:$to) {
      contributionCalendar { totalContributions weeks {
        contributionDays { date weekday contributionCount contributionLevel }
      }}
    }
  }
}`;

// Per-server cache. Only validated calendars enter the cache.
const cache = new Map<string,{data:Calendar; expires:number}>();
const pending = new Map<string,Promise<Calendar>>();
let firstYear: number | undefined;
export async function load(period:string) {
  const now = Date.now(), today = iso(now);
  const {start,end,historical} = bounds(period,today);
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) throw Error();
  const key = period + ":" + end;
  for (const [id,entry] of cache) if (entry.expires + 86400000 < now) cache.delete(id);
  const saved = cache.get(key);
  if (saved && saved.expires > now) return {...saved.data,today};
  const running = pending.get(key);
  if (running) return running;
  const request = async () => {
    const variables = {login,from:start+"T00:00:00Z",to:end+"T23:59:59Z"};
    const res = await fetch("https://api.github.com/graphql",{
      method:"POST",cache:"no-store",signal:AbortSignal.timeout(8000),
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json","User-Agent":"MayuLabs"},
      body:JSON.stringify({query,variables})
    });
    if (!res.ok) throw Error();
    const data = normalize(await res.json(),login,period,today);
    firstYear = data.first;
    cache.set(key,{data,expires:now+(historical?24:1)*3600000});
    return data;
  };
  const task = request().catch(() => {
    if (saved) return {...saved.data,today};
    throw Error();
  }).finally(()=>pending.delete(key));
  pending.set(key,task);
  return task;
}

export async function supported(period:string) {
  if (period === "rolling") return true;
  if (!/^\d{4}$/.test(period) || +period < 2008 || +period > new Date().getUTCFullYear()) return false;
  return +period >= (firstYear ?? (await load("rolling")).first);
}
