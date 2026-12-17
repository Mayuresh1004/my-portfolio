import {tracks,type Catalog} from "./tracks";

export const catalog:Catalog=JSON.parse(process.env.MAYUFM_CATALOG!);
const available=tracks.filter(t=>!catalog.unavailable.includes(t.id));
const key="mayulabs-fm-v1";
const modes=["off","all","one"] as const;
type Mode=typeof modes[number];
type Status="paused"|"loading"|"playing"|"error";
type Preferences={id:string;volume:number;muted:boolean;shuffle:boolean;repeat:Mode};
type State=Preferences & {status:Status;unavailable:string[];durations:Record<string,number>};
const initial:State={id:(available[0]??tracks[0]).id,volume:30,muted:false,shuffle:false,
  repeat:"off",status:"paused",durations:catalog.durations,unavailable:catalog.unavailable};

export class Radio {
  private state=initial;
  private listeners=new Set<()=>void>();
  private bag:string[]|null=null;
  private history:string[]=[];

  private revision=0;
  private wanted=false;
  private covered=false;
  audio!:HTMLAudioElement;

  snapshot=()=>this.state;
  server=()=>initial;
  subscribe=(fn:()=>void)=>{
    this.listeners.add(fn);
    return ()=>{this.listeners.delete(fn);};
  };
  private update(change:Partial<State>){
    this.state={...this.state,...change};
    this.listeners.forEach(fn=>fn());
  }
  private preferences(change:Partial<Preferences>){
    this.update(change);
    const {id,volume,muted,shuffle,repeat}=this.state;
    try {localStorage.setItem(key,JSON.stringify({id,volume,muted,shuffle,repeat}));} catch { /* Session only */ }
    this.mix();
  }
  private mix(){
    this.audio.volume=this.state.volume/100;
    this.audio.muted=this.state.muted || this.covered;
  }
  private status(status:Status){
    if(this.state.status!==status) this.update({status});
  }
  mount=(audio:HTMLAudioElement)=>{
    this.audio=audio;
    try {
      const p=JSON.parse(localStorage.getItem(key)??"{}");
      this.update({
        id:available.some(t=>t.id===p.id)?p.id:initial.id,
        volume:Number.isInteger(p.volume)&&p.volume>0&&p.volume<=100?p.volume:initial.volume,
        muted:p.muted===true,shuffle:p.shuffle===true,repeat:modes.includes(p.repeat)?p.repeat:"off",
      });
    } catch { /* Defaults also work with blocked storage. */ }
    const controller=new AbortController();
    const options={signal:controller.signal};
    const intro=()=>{
      this.covered=document.documentElement.hasAttribute("data-identifying");
      this.mix();
    };
    intro();
    window.addEventListener("mayulabs:intro",intro,options);
    const metadata=()=>{
      const {duration}=audio;
      const {id,durations}=this.state;
      if(Number.isFinite(duration)&&duration>0&&duration!==durations[id])
        this.update({durations:{...durations,[id]:duration}});
    };
    const buffering=()=>{if(this.wanted) this.status("loading");};
    const playing=()=>{if(!audio.paused&&this.wanted) this.status("playing");};
    audio.addEventListener("loadedmetadata",metadata,options);
    audio.addEventListener("durationchange",metadata,options);
    audio.addEventListener("waiting",buffering,options);
    audio.addEventListener("play",buffering,options);
    audio.addEventListener("canplay",playing,options);
    audio.addEventListener("playing",playing,options);
    audio.addEventListener("pause",()=>{
      if(audio.paused&&!audio.ended&&this.state.status!=="error"){
        this.wanted=false;
        this.status("paused");
      }
    },options);
    audio.addEventListener("ended",()=>{
      if(!audio.ended||!this.wanted) return;
      if(this.state.repeat==="one"){audio.currentTime=0;this.start();}
      else this.next(true);
    },options);
    audio.addEventListener("error",()=>{if(audio.error) this.fail(true);},options);
    return ()=>{
      controller.abort();
      this.revision++;
      audio.pause();
    };
  };
  private fail(invalid=false){
    if(invalid&&!this.state.unavailable.includes(this.state.id)){
      this.update({unavailable:[...this.state.unavailable,this.state.id]});
    }
    this.wanted=false;
    this.status("error");
  }
  private start(){
    const audio=this.audio;
    const track=tracks.find(t=>t.id===this.state.id)!;
    const revision=++this.revision;
    if(this.state.unavailable.includes(track.id)) return this.fail();
    this.wanted=true;
    this.status("loading");
    try {
      if(!audio.hasAttribute("src")||audio.error) audio.src=track.src;
      if(audio.ended) audio.currentTime=0;
      audio.play().catch(()=>{if(this.revision===revision) this.fail();});
    } catch {this.fail();}
  }
  toggle=()=>{
    if(!this.wanted) return this.start();
    this.wanted=false;
    this.revision++;
    this.audio.pause();
    this.status("paused");
  };
  seek=(value:number)=>{
    if(Number.isFinite(this.audio.duration)) this.audio.currentTime=Math.min(this.audio.duration,Math.max(0,value));
    return this.audio.currentTime;
  };
  volume=(value:number)=>this.preferences(value?{volume:value,muted:false}:{muted:true});
  mute=()=>this.preferences({muted:!this.state.muted});
  repeat=()=>this.preferences({repeat:modes[(modes.indexOf(this.state.repeat)+1)%modes.length]});
  shuffle=()=>{
    this.bag=null;
    this.history=[];
    this.preferences({shuffle:!this.state.shuffle});
  };
  select=(id:string,play=true,remember=true)=>{
    if(id!==this.state.id){
      if(remember) this.history=[...this.history.slice(-99),this.state.id];
      if(this.bag) this.bag=this.bag.filter(item=>item!==id);
      this.revision++;
      this.wanted=false;
      this.audio.pause();
      this.audio.removeAttribute("src");
      this.audio.load();
      this.preferences({id});
      this.status("paused");
    } else if(this.wanted) return;
    if(play) this.start();
  };
  previous=()=>{
    if(this.audio.currentTime>3&&!this.audio.ended){this.audio.currentTime=0;return;}
    const index=tracks.findIndex(t=>t.id===this.state.id);
    if(this.bag&&!this.bag.includes(this.state.id)) this.bag.push(this.state.id);
    const previous=this.history.pop()??tracks[(index+tracks.length-1)%tracks.length].id;
    this.select(previous,this.wanted,false);
  };
  next=(ended=false)=>{
    const {shuffle,id,repeat}=this.state;
    // Never chain failed requests. Only automatic advance skips known failures.
    const queue=ended?tracks.filter(t=>!this.state.unavailable.includes(t.id)):tracks;
    const index=queue.findIndex(t=>t.id===id);
    if(index<0) return this.fail();
    if(ended&&this.bag) this.bag=this.bag.filter(item=>!this.state.unavailable.includes(item));
    if(ended&&repeat==="off"&&(shuffle?this.bag?.length===0:index===queue.length-1)){
      this.wanted=false;
      this.status("paused");
      return;
    }
    let next=queue[(index+1)%queue.length].id;
    if(shuffle&&queue.length>1){
      if(!this.bag?.length) this.bag=queue.map(t=>t.id).filter(item=>item!==id);
      next=this.bag.splice(Math.floor(Math.random()*this.bag.length),1)[0];
    }
    if(next===id&&ended) return this.start();
    this.select(next,this.wanted);
  };
}
