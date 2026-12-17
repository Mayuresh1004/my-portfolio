import {site} from "@/config/site";

export interface Track {
  id:string;
  title:string;
  region:string;
  src:string|null;
  artwork:string;
  artist?:string;
  isPlaceholder?:boolean;
}

function demo(id:string,title:string,region:string):Track {
  return {id,title,region,src:null,artwork:site.banner,isPlaceholder:true};
}

export const tracks:readonly Track[]=[
  demo("littleroot-town","Littleroot Town","Hoenn"),
  demo("pokemon-center","Pokémon Center","Various"),
  demo("national-park","National Park","Johto"),
  demo("ecruteak-city","Ecruteak City","Johto"),
  demo("route-209","Route 209","Sinnoh"),
  demo("driftveil-city","Driftveil City","Unova"),
];

export const channels={
  music:{volume:35,enabled:true},
  rain:{volume:20,enabled:false,hint:"Rain ambience coming soon"},
  sfx:{volume:25,enabled:false,hint:"Sound effects coming soon"},
};
