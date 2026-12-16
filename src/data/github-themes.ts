function theme(name:string, low:string, mid:string, high:string, accent:string) {
  const id = name.toLowerCase();
  return {id,name,accent,colors:["#18181B",low,mid,high,accent],
    sprite:"/assets/sprites/github/"+id+".png", selector:"#activity-orb"};
}
export const themes = [
  theme("Pikachu","#493B12","#856A13","#C99E0D","#FFCB05"),
  theme("Bulbasaur","#123322","#17643A","#239C55","#4ADE80"),
  theme("Charmander","#472411","#884018","#C76022","#FB923C"),
  theme("Squirtle","#152B48","#224B80","#3678C5","#60A5FA"),
  theme("Gengar","#302046","#553485","#8055CA","#A78BFA"),
  theme("Sylveon","#442034","#81365C","#BC5085","#F472B6"),
];
