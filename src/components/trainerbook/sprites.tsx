import Image from "next/image";
import {useState} from "react";
import {sprite,type Entry} from "./model";

// Visible pixel bounds [left, top, right, bottom), excluding transparent padding.
// Red is reserved for the owner and has no visitor ID.
type Bounds=readonly [number,number,number,number];
const trainers:Record<Entry["avatar"],Bounds>={
  red:[22,8,59,77],
  ethan:[24,12,60,77],
  lyra:[24,10,59,75],
  brendan:[24,9,58,77],
  may:[24,10,60,77],
  lucas:[15,13,51,79],
  dawn:[23,14,62,79],
  hilbert:[20,8,55,79],
  hilda:[20,5,60,79],
  nate:[21,6,57,76],
  rosa:[13,10,55,77],
  calem:[26,4,53,80],
  serena:[22,8,63,78],
};
const partners:Partial<Record<number,Bounds>>={
  1:[28,30,63,63],
  6:[9,8,83,88],
  7:[29,29,67,68],
  25:[31,24,70,70],
  94:[17,20,75,76],
  133:[30,21,67,68],
  143:[18,15,80,82],
  149:[18,7,82,87],
  150:[17,18,85,83],
  151:[26,27,76,69],
  196:[26,22,67,75],
  197:[27,22,69,73],
  254:[16,12,80,83],
  257:[19,11,78,86],
  258:[29,27,68,69],
  282:[14,11,83,84],
  359:[22,19,75,77],
  376:[9,22,86,74],
  384:[4,6,93,89],
  445:[9,10,82,86],
  448:[25,17,71,80],
  472:[12,20,85,77],
  658:[10,15,85,80],
  700:[28,19,71,77],
};

function placement([left,top,right,bottom]:Bounds,size:number){
  // Fit the opaque rectangle inside the slot and put its last row on the floor.
  const scale=Math.min(1/(right-left),1/(bottom-top));
  return {
    width:size*scale*100+"%",
    left:(1-(left+right)*scale)*50+"%",
    bottom:(bottom-size)*scale*100+"%",
  };
}

export function Avatar({id}:{id:Entry["avatar"]}){
  return <span className="tb-avatar">
    <Image key={id} alt="" src={"/sprites/trainers/"+id+".png"} width={80} height={80}
      style={placement(trainers[id],80)} unoptimized loading="eager"/>
  </span>;
}

const failed=new Set<number>();

// Read the alpha channel of a remote partner only when selected for a card.
// Keep the original PNG as the displayed image.
async function measure(image:HTMLImageElement):Promise<Bounds|undefined>{
  if(typeof VideoFrame==="undefined") return;
  const frame=new VideoFrame(image,{timestamp:0});
  try {
    const n=image.naturalWidth;
    const pixels=new Uint8Array(n*n*4);
    await frame.copyTo(pixels,{format:"RGBA"});
    let left=n,top=n,right=0,bottom=0;
    for(let i=0;i<n*n;i++){
      if(!pixels[4*i+3]) continue;
      const x=i%n,y=Math.floor(i/n);
      left=Math.min(left,x);top=Math.min(top,y);
      right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
    }
    if(right>left) return [left,top,right,bottom];
  } finally {frame.close();}
}

export function Partner({id,portrait=false}:{id:number;portrait?:boolean}){
  const [broken,setBroken]=useState(false);
  const [box,setBox]=useState(()=>partners[id]);
  if(broken||failed.has(id)) return <span aria-hidden="true" className="tb-missing">?</span>;
  const image=<Image className="tb-partner" src={sprite(id)} width={96} height={96} unoptimized alt=""
    crossOrigin={portrait?"anonymous":undefined}
    style={portrait?placement(box??[12,12,84,84],96):undefined}
    onLoad={event=>{
      event.currentTarget.dataset.ready="true";
      if(!portrait||box) return;
      measure(event.currentTarget).then(bounds=>{
        if(bounds){partners[id]=bounds;setBox(bounds);}
      }).catch(()=>{ /* Keep the centered fallback on unsupported browsers. */ });
    }}
    onError={()=>{failed.add(id);setBroken(true);}}/>;
  return portrait?<span className="tb-buddy">{image}</span>:image;
}
