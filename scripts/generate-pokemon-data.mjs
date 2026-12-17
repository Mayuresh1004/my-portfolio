import {writeFile,rename} from "node:fs/promises";
const special={
  "mr-mime":"Mr. Mime","mr-rime":"Mr. Rime","mime-jr":"Mime Jr.",
  "type-null":"Type: Null","nidoran-f":"Nidoran♀","nidoran-m":"Nidoran♂",
  farfetchd:"Farfetch’d",sirfetchd:"Sirfetch’d",flabebe:"Flabébé",
  "jangmo-o":"Jangmo-o","hakamo-o":"Hakamo-o","kommo-o":"Kommo-o",
  "porygon-z":"Porygon-Z","ho-oh":"Ho-Oh","wo-chien":"Wo-Chien",
  "chien-pao":"Chien-Pao","ting-lu":"Ting-Lu","chi-yu":"Chi-Yu",
};
const list=new Map();
const seen=new Set();
let url="https://pokeapi.co/api/v2/pokemon-species?limit=2000";
let count=0;
while(url){
  if(seen.has(url)) throw Error("Pagination cycle");
  seen.add(url);
  const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!res.ok) throw Error("Species request failed "+res.status);
  const page=await res.json();
  count=page.count;
  for(const item of page.results){
    const id=Number(item.url.match(/pokemon-species\/(\d+)\/?$/)?.[1]);
    if(!id) throw Error("Invalid species ID");
    const slug=item.name;
    const name=special[slug]??slug.split("-").map(w=>w[0].toUpperCase()+w.slice(1)).join(" ");
    list.set(id,{id,name,slug});
  }
  url=page.next;
}
if(!count||list.size!==count) throw Error("Incomplete catalog");
const target="src/data/pokemon.json";
await writeFile(target+".tmp",JSON.stringify([...list.values()].sort((a,b)=>a.id-b.id))+"\n");
await rename(target+".tmp",target);
console.log("Species:",count);
