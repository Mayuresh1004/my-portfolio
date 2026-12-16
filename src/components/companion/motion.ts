export const settings = {
  speed:195, sprint:455, stop:44, resume:56, catchUp:195, delay:85,
  turnMargin:0.105, scale:1.25, wakeDistance:6, staySit:1150,
  glance:3300, sit:8500, snack:16000, sleep:25000,
  glanceChance:0.65, snackChance:0.45, hopChance:0.18, breathChance:0.25,
};
export type Point = {x:number; y:number};
export const distance = (a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const sector = Math.PI/4;

// PMD rows run from south toward east in screen coordinates.
export function direction(x:number,y:number,previous:number) {
  const angle = Math.atan2(x,y);
  const diff = angle-previous*sector;
  return Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff))) < sector/2+settings.turnMargin
    ? previous : (Math.round(angle/sector)+8)%8;
}

export class Motion {
  position:Point = {x:0,y:0};
  goal:Point = {x:0,y:0};
  path:(Point & {at:number})[] = [];
  speed = 0;
  row = 0;
  fast = false;
  heading = 0;
  private departure = 0;

  reset() {
    this.path.length=0;
    this.speed=0;
    this.fast=false;
  }

  follow(p:Point,now:number) {
    this.goal=p;
    if (this.fast || distance(this.position,p)>settings.catchUp) {
      this.fast=true;
      this.path.length=0;
      return;
    }
    if (!this.path.length) this.departure=now+settings.delay;
    if (this.path.length>=18) this.path.shift();
    this.path.push({...p,at:now});
  }

  step(now:number,dt:number,stay:boolean) {
    const p=this.position, gap=distance(p,this.goal), stop=stay ? 0 : settings.stop;
    if (gap<=stop+0.05) {
      if (stay) Object.assign(p,this.goal);
      this.reset();
      return true;
    }
    if (gap>settings.catchUp) this.fast=true;
    if (this.fast && gap<settings.catchUp*0.55) this.fast=false;
    while (this.path.length && (this.fast || now-this.path[0].at>settings.delay+90 ||
      distance(p,this.path[0])<6 || (this.path[1] && now-this.path[1].at>=settings.delay))) this.path.shift();
    const next=this.path[0];
    if (next && !this.speed && now<this.departure) return false;
    const target=next || this.goal;
    const angle=Math.atan2(target.y-p.y,target.x-p.x);
    const delta=angle-this.heading;
    this.heading=this.speed && gap>stop+18 && Math.cos(delta)>0
      ? this.heading+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*22)) : angle;
    this.speed+=((this.fast?settings.sprint:settings.speed)-this.speed)*(1-Math.exp(-dt*10));
    const length=Math.min(this.speed*dt,gap-stop,distance(p,target));
    const dx=Math.cos(this.heading)*length, dy=Math.sin(this.heading)*length;
    p.x+=dx; p.y+=dy;
    if (length>0.01) this.row=direction(dx,dy,this.row);
    return false;
  }
}
