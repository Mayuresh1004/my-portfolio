import {test} from "node:test";
import assert from "node:assert/strict";
import {bounds,shift,statistics,normalize} from "../src/lib/github/calendar.ts";

function sample(period,today,counts={}) {
  const {start,end} = bounds(period,today);
  const weeks = [];
  let totalContributions = 0;
  for(let date=start;date<=end;date=shift(date,1)){
    const weekday = new Date(date).getUTCDay();
    if(!weekday || !weeks.length) weeks.push({contributionDays:[]});
    const contributionCount = counts[date] ?? 0;
    totalContributions+=contributionCount;
    weeks.at(-1).contributionDays.push({date,weekday,contributionCount,contributionLevel:contributionCount?"FIRST_QUARTILE":"NONE"});
  }
  return {data:{user:{login:"test",createdAt:"2010-01-01T00:00:00Z",contributionsCollection:{contributionCalendar:{weeks,totalContributions}}}}};
}
const today = "2025-01-04";
const read = (year,counts)=>normalize(sample(year,today,counts),"test",year,today);
test("empty year and leap day",()=>{
  const data=read("2024");
  assert.deepEqual([data.days.length,data.total,data.active,data.longest,data.streak],[366,0,0,0,0]);
  assert.equal(read("2024",{"2024-02-28":1,"2024-02-29":3,"2024-03-01":1}).longest,3);
});
test("single day, multiple contributions, unfinished today",()=>{
  const data=read("2025",{"2025-01-03":7});
  assert.deepEqual([data.days.length,data.total,data.active,data.longest,data.streak],[4,7,1,1,1]);
});
test("interrupted run and historical final day",()=>{
  const days=[1,1,0,1,0].map(n=>[n,n]);
  assert.deepEqual(statistics(days,false),{active:3,longest:2,streak:1});
  assert.equal(statistics(days,true).streak,0);
  assert.equal(read("2024",{"2024-12-31":1}).streak,1);
});
test("rolling year crosses December, January and leap boundary",()=>{
  const d=read("rolling",{"2024-12-31":2,"2025-01-01":1});
  assert.deepEqual([d.start,d.days.length,d.longest,d.streak],["2024-01-05",366,2,0]);
  assert.equal(bounds("rolling","2024-02-29").start,"2023-03-01");
});
test("partial weeks and 54-column year",()=>{
  const d=read("2016",{"2016-12-31":1});
  assert.equal(d.days.at(-1)[0],1);
  const leap=normalize(sample("2028","2029-01-02"),"test","2028","2029-01-02");
  assert.equal(Math.ceil((new Date(leap.start).getUTCDay()+leap.days.length)/7),54);
});
test("errors, missing dates, invalid periods and empty calendar",()=>{
  for (const x of [{errors:[{}]},null,{data:{user:null}}]) assert.throws(()=>normalize(x,"test","rolling",today));
  for (const x of ["2026","2007","bad"]) assert.throws(()=>bounds(x,today));
  const input=sample("2025",today);
  const weeks=input.data.user.contributionsCollection.contributionCalendar.weeks;
  weeks[0].contributionDays.pop();
  assert.throws(()=>normalize(input,"test","2025",today));
  weeks.length=0;
  assert.equal(normalize(input,"test","2025",today).active,0);
});
