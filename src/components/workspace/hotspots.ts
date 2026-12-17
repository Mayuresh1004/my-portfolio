import {scene} from "./config";

export const preferences = {
  hint:true, hoverDelay:230, sipDuration:1550, longSipDuration:1800, treasureAt:5,
  keys:{coffee:"mayulabs-coffee-count",hat:"mayulabs-hat-count",discovered:"mayulabs-workspace-discovered"},
};
export const cups=[
  "+10 energy","+5 debugging","Productivity +20%","Sleep schedule -50%",
  "Too much caffeine. Go touch grass.","Are you okay?","Coffee is not a substitute for sleep.",
];
export const extras=[
  "Have some water.","Another one?","Caffeine overflow.","429 Too Many Coffees",
  "Coffee dependency detected.","Stack overflow. Literally.",
];
export const tales=[
  "Still searching for the One Piece.","Future Pirate King. Current backend developer.",
  "My treasure? A deployment that works on the first try.",
  "The Grand Line has better documentation than AWS.","Somewhere out there is a bug-free codebase.",
  "One more island. One more deployment.",
];
export const treasure="You found my treasure. It's the friends, bugs and deployments we made along the way.";

export type Spot = {
  id:string; label:string; tip:string; enabled:boolean;
  // Left, top, width and height in the original artwork.
  box:readonly [number,number,number,number]; shape:string;
} & ({type:"route"|"scroll";href:string} | {type:"replay"|"hat"|"photo"|"coffee"|"lamp"});

export const spots:readonly Spot[]=[
  {id:"pokedex",type:"replay",enabled:true,label:"Replay intro",tip:"Replay intro",
    box:[594,607,156,74],shape:"polygon(0 32%,41% 0,69% 3%,100% 41%,100% 66%,55% 100%,0 58%)"},
  {id:"hat",type:"hat",enabled:true,label:"Explore the straw hat",tip:"A familiar straw hat...",
    box:[435,105,90,140],shape:"ellipse(47% 50% at 50% 50%)"},
  {id:"photo",type:"photo",enabled:true,label:"Open the Mumbai postcard",tip:"Mumbai, India",
    box:[277,224,110,106],shape:"polygon(0 3%,88% 0,100% 97%,12% 100%)"},
  {id:"books",type:"scroll",href:"#stack",enabled:true,label:"Jump to Tech Stack",tip:"cat skills.json",
    box:[65,385,201,158],shape:"polygon(0 14%,10% 14%,10% 1%,50% 7%,63% 0,100% 9%,100% 92%,0 100%)"},
  {id:"lamp",type:"lamp",enabled:scene.enabled.lamp,label:"Desk lamp",tip:"Turn off lamp",
    box:[scene.lamp[0]-60,scene.lamp[1]-60,120,120],shape:"polygon(0 8%,28% 0,49% 20%,79% 28%,98% 49%,90% 64%,59% 88%,26% 94%,14% 72%,14% 43%)"},
  {id:"projects",type:"route",href:"/projects",enabled:true,label:"View projects",tip:"~/projects",
    box:[555,228,332,234],shape:"polygon(0 0,100% 5%,100% 87%,0 100%)"},
  {id:"activity",type:"scroll",href:"#github-activity",enabled:true,label:"Jump to GitHub Activity",tip:"git log --oneline",
    box:[905,243,300,191],shape:"polygon(0 0,100% 3%,100% 95%,0 100%)"},
  {id:"mug",type:"coffee",enabled:true,label:"Take a sip of coffee",tip:"Take a sip",
    box:[451,552,100,96],shape:"polygon(26% 8%,47% 0,83% 1%,100% 10%,96% 85%,80% 99%,41% 99%,25% 83%,25% 78%,3% 66%,0 43%,22% 30%)"},
];
