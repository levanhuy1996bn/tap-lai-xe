
// Residents who fill the remaining pews and the forecourt. Their position is a
// function of the service clock, so they need no per-frame state and can never
// block the aisle choreography, the drivers or the player.
const soft=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u)};
const pace=1.25,gate=25,lane=.42;
const cap={off:0,low:14,normal:40,high:52,ultra:60};
const feast=today=>!!today&&(today.sun||/Giáng sinh|Giáng Sinh|Phục sinh|Phục Sinh|Lễ trọng/.test(today.title??''));

export function congregationSize(site,today,quality='normal'){
  const busy=feast(today)||site.duration>300;
  return Math.min(cap[quality]??cap.normal,busy?60:22);
}
// Outer and middle places first. Every second row keeps its aisle place free,
// so the player usually finds an empty one. If not, the neighbour gives it up.
function places(site){
  if(site.faithfulPlaces)return site.faithfulPlaces;
  const seats=[],yard=[];
  for(const [i,pew] of site.pews.entries()){
    const sign=Math.sign(pew.dx),edge=pew.length/2;
    seats.push({pew,x:pew.dx+sign*(edge-.55)});
    seats.push({pew,x:pew.dx});
    if(i%2)seats.push({pew,x:pew.dx-sign*(edge-.5)});
  }
  // Late arrivals stand behind the entrance in two blocks beside the path.
  for(let row=0;row<8;row++)for(const side of [-1,1])for(const col of [0,1])
    yard.push({x:side*(1.95+col*.78+.1*Math.sin(row*2.3+col)),z:5.6+row*1.12+.12*Math.cos(row*1.7+side)});
  return site.faithfulPlaces={seats,yard};
}
const near=(a,b,x,z)=>Math.abs(a-x)<.73&&Math.abs(b-z)<.6;

export function updateCongregation(site,car,player,vehicle){
  const list=site.faithful??=[];
  const quality=car.trafficQuality??'normal';
  if(quality==='off'){list.length=0;return}
  const {seats,yard}=places(site);
  const time=site.time??0,duration=site.duration??234;
  const total=congregationSize(site,site.displayDay,quality);
  const seated=player?.church===site.id?player:null;
  let count=0;
  const show=(i,data)=>{
    const a=list[count]??={};
    // Offset the look index so neighbours differ from the original visitors.
    Object.assign(a,{i:i+31,stride:0,gait:0,sit:0,kneel:0,yaw:0,bow:0,receive:0,hidden:false,pew:null,want:null,stage:'seated'},data);
    count++;
  };
  const visiting=site.silent&&(time<-70||time>duration+75);
  if(visiting){
    // Outside services a few people stay to pray.
    const hour=((time%240)+240)%240;
    for(const [k,index] of [3,11,18,24].entries()){
      const s=seats[index%seats.length];
      if((k+Math.floor(hour/60))%4===3||taken(s))continue;
      show(k,{x:s.x,z:s.pew.dz,seat:s.x,pew:s.pew,sit:k%2,kneel:k%2?0:1});
    }
    list.length=count;return;
  }
  function taken(s){
    return site.people?.some(a=>a.pew===s.pew&&Math.abs(a.seat-s.x)<.73)||
      seated&&near(seated.x-site.x,seated.z-site.z,s.x,s.pew.dz);
  }
  const mass=site.mass,pose=mass?.pose??'sit';
  let i=0;
  for(const s of seats){
    if(count>=total)break;
    i++;
    if(taken(s))continue;
    const side=Math.sign(s.x),row=s.pew.dz-.82;
    const enter=gate-row,walk=(enter+Math.abs(s.x-side*lane))/pace;
    const arrive=-58+(i*7%seats.length)*1.05,leave=duration+5+(i*5%seats.length)*1.15;
    if(time<arrive||time>leave+walk+1)continue;
    const inside=time<arrive+walk,out=time>leave;
    if(!inside&&!out){
      const stand=pose!=='sit'&&!site.waiting?1:0;
      show(i,{x:s.x,z:s.pew.dz-.82*stand,seat:s.x,pew:s.pew,sit:1-stand,kneel:pose==='kneel'?1:0});
      const a=list[count-1];
      // Rise and kneel with a personal delay instead of as one body.
      a.want={sit:a.sit,kneel:a.kneel};
      continue;
    }
    const d=(out?time-leave:arrive+walk-time)*pace,across=Math.abs(s.x-side*lane);
    const x=d<across?s.x-side*Math.min(d,across):side*lane,z=row+Math.max(0,d-across);
    if(car.onFoot&&near(car.onFoot.x-site.x,car.onFoot.z-site.z,x,z))continue;
    show(i,{x,z,seat:s.x,stage:out?'exit':'enter',gait:1,stride:d*4.4+i,
      yaw:d<across?side*(out?1:-1)*Math.PI/2:out?Math.PI:0});
  }
  // Sundays and feasts overflow into the forecourt.
  if(total>30)for(const [k,p] of yard.entries()){
    if(count>=total)break;
    const arrive=-40+k*1.3,leave=duration+2+k*.45;
    if(time<arrive||time>leave)continue;
    if(vehicle&&Math.abs(vehicle.x-site.x-p.x)<vehicle.width+.5&&Math.abs(vehicle.z-site.z-p.z)<vehicle.length+.5)continue;
    if(car.onFoot&&near(car.onFoot.x-site.x,car.onFoot.z-site.z,p.x,p.z))continue;
    show(200+k,{x:p.x,z:p.z,stage:'yard'});
  }
  list.length=count;
}

// Ease the shared cue into each person's own pose. Kept separate so tests and
// reduced motion can read the target pose directly.
const poses=new WeakMap();
export function easeCongregation(site,dt){
  let memory=poses.get(site);
  if(!memory)poses.set(site,memory=new Map());
  for(const a of site.faithful??[]){
    if(!a.want){memory.delete(a.i);continue}
    const old=memory.get(a.i)??{...a.want};
    const rate=dt*(.62+.05*(a.i*7%6));
    for(const key of ['sit','kneel'])old[key]+=Math.max(-rate,Math.min(rate,a.want[key]-old[key]));
    memory.set(a.i,old);
    a.sit=old.sit;a.kneel=old.kneel;
    a.z=a.pew.dz-.82*(1-soft(old.sit));
  }
}
