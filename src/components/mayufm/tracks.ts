export interface Track {
  id:string;
  title:string;
  region:string;
  version:"Original"|"Lo-fi";
  src:string;
  artwork:string;
}

function track(id:string,title:string,region:string,version:Track["version"]="Lo-fi"):Track {
  return {id,title,region,version,src:"/audio/music/"+id+".mp3",artwork:"/images/mayufm/"+id+".webp"};
}

export const tracks:readonly Track[]=[
  track("littleroot-town","Littleroot Town","Hoenn"),
  track("pokemon-center","Pokémon Center","Sinnoh","Original"),
  track("national-park","National Park","Johto"),
  track("ecruteak-city","Ecruteak City","Johto"),
  track("route-209","Route 209","Sinnoh"),
  track("driftveil-city","Driftveil City","Unova","Original"),
  track("accumula-town","Accumula Town","Unova","Original"),
  track("twinleaf-town","Twinleaf Town","Sinnoh"),
  track("pokemon-league","Pokémon League","Sinnoh"),
  track("laverre-city","Laverre City","Kalos"),
];

export interface Catalog {
  unavailable:string[];
  missingArt:string[];
  durations:Record<string,number>;
}
