function theme(name:string, low:string, mid:string, high:string, accent:string) {
  const id = name.toLowerCase();
  return {id,name,accent,colors:["#18181B",low,mid,high,accent],
    sprite:"/assets/sprites/github/"+id+".png", selector:"#activity-orb"};
}
export const themes = [
  theme("Pikachu","#5D4B12","#856A13","#C99E0D","#FFCB05"),
  theme("Bulbasaur","#19482E","#17643A","#239C55","#4ADE80"),
  theme("Charmander","#5E3218","#884018","#C76022","#FB923C"),
  theme("Squirtle","#1D3C60","#224B80","#3678C5","#60A5FA"),
  theme("Gengar","#432D61","#553485","#8055CA","#A78BFA"),
  theme("Sylveon","#602C48","#81365C","#BC5085","#F472B6"),
];
