// Paw attachment points in the supplied 40×56 Idle cells, starting at south.
// The three westward views mirror their eastward counterparts.
const roots = [
  [[14,24],[24,24],[12,21],[26,21]],
  [[16,26],[23,24],[12,23],[18,23]],
  [[21,23],[23,22],[14,24],[16,24]],
  [[20,24],[23,22],[13,24],[18,26]],
  [[13,24],[23,23],[15,27],[22,24]],
];

// Four phases: rear push, extension, front contact and recovery.
// Each pair is [forward reach, drop] in source pixels.
const poses = [
  [[2,4],[0,3],[-3,5],[-4,3]],
  [[5,3],[3,3],[-5,2],[-3,2]],
  [[3,6],[4,4],[0,3],[-2,2]],
  [[-2,5],[0,5],[3,4],[1,5]],
];

function paws(row:number,phase:number) {
  const facing=Math.min(row,8-row);
  const lateral=[0,0.7,1,0.7,0][facing];
  const shadows:string[]=[];
  // Paint the distant pair darker. The original body covers the joints.
  for (const leg of [1,3,0,2]) {
    const [x,y]=roots[facing][leg];
    const [reach,drop]=poses[phase][leg];
    const dx=Math.round(lateral*reach);
    const dy=drop+Math.round((1-lateral)*reach*(facing<2?0.45:-0.45));
    const steps=Math.max(Math.abs(dx),Math.abs(dy),1);
    for (let i=0;i<=steps;i++) {
      const px=x+Math.round(dx*i/steps);
      const py=y+Math.round(dy*i/steps);
      const at=(row>4?39-px:px)+"px "+py+"px ";
      shadows.push(at+"0 1px "+(leg%2?"#a76f00":"#dfb700"));
    }
  }
  return shadows.join(",");
}

// Cache once per direction, outside the movement loop.
const cache=new Map<number,string>();
export function stride(row:number,phase:number) {
  const key=row*4+phase;
  if (!cache.has(key)) cache.set(key,paws(row,phase));
  return cache.get(key)!;
}
