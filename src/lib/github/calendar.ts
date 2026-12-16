const dayMs = 86400000;
export const iso = (time: number) => new Date(time).toISOString().slice(0,10);
export const shift = (date: string, days: number) => iso(Date.parse(date) + days * dayMs);
export const yearOf = (date: string) => Number(date.slice(0,4));

export function bounds(period: string, today: string) {
  const year = yearOf(today);
  if (period === "rolling") {
    const anniversary = today.endsWith("-02-29") ? "-02-28" : today.slice(4);
    return {start:shift((year-1)+anniversary,1), end:today, historical:false};
  }
  if (!/^\d{4}$/.test(period) || +period < 2008 || +period > year) throw Error();
  const historical = +period < year;
  return {start:period+"-01-01", end:historical ? period+"-12-31" : today, historical};
}

export type Entry = [count:number, level:number];
export type Calendar = ReturnType<typeof normalize>;

export function statistics(days: Entry[], historical:boolean) {
  let active = 0, longest = 0, run = 0, streak = 0;
  days.forEach(([count], i) => {
    if (count) active++;
    run = count ? run+1 : 0;
    longest = Math.max(run,longest);
    if (historical || count || i !== days.length-1) streak = run;
  });
  return {active,longest,streak};
}

function record(value:unknown): Record<string,unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error();
  return value as Record<string,unknown>;
}
function natural(n:unknown) {
  if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 0) throw Error();
  return n;
}
const levels = ["NONE","FIRST_QUARTILE","SECOND_QUARTILE","THIRD_QUARTILE","FOURTH_QUARTILE"];
export function normalize(raw:unknown, login:string, period:string, today:string) {
  const response = record(raw);
  if (response.errors) throw Error();
  const user = record(record(response.data).user);
  if (typeof user.login !== "string" || user.login.toLowerCase() !== login.toLowerCase()
      || typeof user.createdAt !== "string") throw Error();
  const created = iso(Date.parse(user.createdAt));
  const first = yearOf(created);
  if (first < 2008 || created > today || (period !== "rolling" && +period < first)) throw Error();
  const {start,end,historical} = bounds(period,today);
  const calendar = record(record(user.contributionsCollection).contributionCalendar);
  const total = natural(calendar.totalContributions);
  if (!Array.isArray(calendar.weeks)) throw Error();
  const entries = new Map<string,Entry>();
  for (const week of calendar.weeks) {
    const list = record(week).contributionDays;
    if (!Array.isArray(list) || list.length > 7) throw Error();
    for (const item of list) {
      const d = record(item), date = d.date;
      if (typeof date !== "string" || iso(Date.parse(date)) !== date ||
          new Date(date).getUTCDay() !== d.weekday || entries.has(date)) throw Error();
      if (date < start || date > end) continue;
      const count = natural(d.contributionCount);
      const level = levels.indexOf(String(d.contributionLevel));
      if (level < 0 || Boolean(level) !== Boolean(count)) throw Error();
      entries.set(date,[count,level]);
    }
  }
  const days: Entry[] = [];
  for (let date=start; date<=end; date=shift(date,1)) {
    const entry = entries.get(date);
    if (!entry && date >= created && (total || entries.size)) throw Error();
    days.push(entry ?? [0,0]);
  }
  if (days.reduce((sum,[n])=>sum+n,0) !== total) throw Error();
  return {period,today,first,start,days,total,historical,...statistics(days,historical)};
}
