// An original set of soft plucked arpeggios. Render one mono PCM clip on demand.
// The audio element handles timing, seeking, metadata and decoding.
export function demoUrl(index:number){
  const rate=12000;
  const beat=.6+.035*(index%6);
  const frames=Math.ceil(rate*(beat*32+2));
  const buffer=new ArrayBuffer(44+frames*2);
  const view=new DataView(buffer);
  function label(offset:number,value:string){
    for(let i=0;i<value.length;i++) view.setUint8(offset+i,value.charCodeAt(i));
  }
  function word(offset:number,value:number){view.setUint16(offset,value,true);}
  function size(offset:number,value:number){view.setUint32(offset,value,true);}
  label(0,"RIFF");size(4,buffer.byteLength-8);label(8,"WAVEfmt ");size(16,16);
  word(20,1);word(22,1);size(24,rate);size(28,rate*2);word(32,2);word(34,16);
  label(36,"data");size(40,frames*2);
  const pcm=new Int16Array(buffer,44);
  const chords=[[0,7,14,16,23],[-3,4,12,16,19],[-7,0,9,14,16],[-5,2,9,14,19]];
  for(let n=0;n<32;n++){
    const start=Math.round(n*beat*rate);
    const chord=chords[(Math.floor(n/8)+index)%4];
    const pitch=chord[n%8===0?0:1+((n*3+index+Math.floor(n/4))%4)];
    const omega=2*Math.PI*164.81*2**((pitch+index)/12);
    for(let j=0;j<rate*2;j++){
      const t=j/rate;
      const envelope=Math.min(t*65,1)*Math.exp(-2.8*t)*(1-t/2);
      pcm[start+j]+=Math.round(13000*envelope*(Math.sin(omega*t)+.15*Math.sin(omega*2*t)));
    }
  }
  return URL.createObjectURL(new Blob([buffer],{type:"audio/wav"}));
}
