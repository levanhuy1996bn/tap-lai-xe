import {safari} from './wildlife.js';
import {slides} from './aqua.js';
import {rides,snowPark,ridePose,rideTime,carriage} from './winter.js';

// Station coordinates face the ride. Reserve the centre seat and player marker.
export const stations=rides.map((ride,i)=>({...ride,
  angle:[Math.PI/2,Math.PI,0,0,Math.PI,0,0,0,Math.PI,Math.PI,Math.PI/2][i]??0,seats:[4,2,4,2,2][i]??2}));
export const entrance={id:'entrance',name:'Vé trọn gói',x:29,z:-4,angle:-Math.PI/2,seats:2,period:12};
export const slideStations=slides.map(lane=>({id:lane.id,name:lane.name,lane,
  x:lane.x-snowPark.x,z:lane.z-snowPark.z,angle:0,seats:2,period:24}));
export const counters=[entrance,...stations,...slideStations,safari];
export function stationPoint(r,x,z,y=.15){
  const c=Math.cos(r.angle),s=Math.sin(r.angle);
  return {x:r.x+c*x+s*z,z:r.z-s*x+c*z,y,yaw:r.angle+Math.PI};
}
export function rider(r,i,t){
  const side=i%2?1:-1;
  const p=r.id==='train'?carriage(t,-1-Math.floor(i/2)):ridePose(r.id,t);
  if(r.id==='ski'){
    // Start the two downhill runs at different speeds, then slow near the gate.
    const u=Math.max(0,2*t-1),lead=Math.sin(Math.PI*u);
    const ski=ridePose('ski',t+(.055+i*.043)*lead);
    ski.x+=side*(5.56+.12*Math.sin(16*t)-lead*(1.72+1.18*Math.sin(26*t+i)));
    return ski;
  }
  if(r.id==='swing'){
    const x=p.x+3,z=p.z-30;
    p.x=-3-side*z;p.z=30+side*x;p.yaw-=side*Math.PI/2;
    return p;
  }
  const width=r.id==='tower'?(i<2?.85:1.75):r.id==='train'?.46:.59;
  p.x+=side*width*Math.cos(p.yaw);
  p.z-=side*width*Math.sin(p.yaw);
  return p;
}
const mix=(a,b,t)=>a+(b-a)*t;
function move(a,b,t,phase){
  const f=Math.min(1,Math.max(0,t));
  return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),
    yaw:Math.atan2(a.x-b.x,a.z-b.z),walking:true,phase};
}
// Five shifts per seat. The timetable can be sampled after pausing or streaming
// a park back in without simulating any missed frames.
export function guest(r,index,clock){
  const seat=index%r.seats,period=r.period;
  const age=((clock-5-Math.floor(index/r.seats)*period)%(5*period)+5*period)%(5*period);
  const duration=period-5;
  const point=(x,z,h)=>stationPoint(r,x,z,h);
  if(age<duration)return {...rider(r,seat,rideTime(r,age+5)),phase:'ride'};
  const train=r.id==='train',lane=seat*.65;
  const platform=point(train?4.15*(1+Math.floor(seat/2)):1.6+lane,train?1.3:.5,train?3.55:.15);
  const leave=point(train?9.6:3+lane,-3);
  const back=point(1+lane,-9.8);
  // Fill the furthest carriage first. Elsewhere the first customer boards first.
  const order=train?r.seats-1-seat:seat;
  const service=3*period+order*period/r.seats;
  const slot=period/r.seats;
  const end=duration+2;
  if(r.id==='cable'&&age<end)return move(point(seat?1.12:2.08,0),platform,(age-duration)/2,'exit');
  if(age<end)return move(rider(r,seat,1),platform,(age-duration)/2,'exit');
  if(train){
    const upper=point(9.6,1.3,3.55);
    if(age<end+3)return move(platform,upper,(age-end)/3,'exit');
    if(age<end+6)return move(upper,leave,(age-end-3)/3,'exit');
    if(age<end+10)return move(leave,back,(age-end-6)/4,'return');
  }else if(age<end+5)return move(platform,leave,(age-end)/5,'exit');
  if(age<end+10)return move(leave,back,(age-end-5)/5,'return');
  const tail=point(-5,-6.45-r.seats*.99);
  const join=service-period;
  const stroll=point(1+lane,-11.5-.75*seat);
  if(age<end+12)return move(back,stroll,(age-end-10)/2,'return');
  const pause=point(-1.3+lane,-11.5-.75*seat);
  const mid=(end+12+join-5)/2;
  if(age<mid-1)return {...stroll,yaw:r.angle+Math.PI/2,phase:'rest'};
  if(age<mid+1)return move(stroll,pause,(age-mid+1)/2,'return');
  if(age<join-5)return {...pause,yaw:r.angle-Math.PI/2,phase:'rest'};
  if(age<join)return move(pause,tail,(age-join+5)/5,'return');
  if(age<service){
    const steps=(service-age)/slot;
    const shift=Math.min(1,(steps%1)*slot/Math.min(.9,slot-2.95));
    return {...point(-5,-6.45-.99*(Math.floor(steps)+shift)),phase:'queue',walking:shift<1};
  }
  const counter=point(-5,-6.45);
  if(age<service+2.4)return {...counter,phase:'ticket',reach:Math.sin((age-service)*Math.PI/2.4)};
  const gate=point(-2,-3);
  const wait=r.id==='cable'?point(seat?-1.12:-2.08,0):point(-1.1,-1.25-seat*.95);
  const start=service+2.4;
  const side=point(-3.3,-6.45);
  if(age<start+1)return move(counter,side,age-start,'ticketed');
  if(age<start+3)return move(side,gate,(age-start-1)/2,'ticketed');
  if(train){
    const lower=point(.57,-3.2),upper=point(.57,1.3,3.55);
    const queue=point(4.15*(1+Math.floor(seat/2))+(seat%2?.48:-.48),1.35,3.55);
    if(age<start+5)return move(gate,lower,(age-start-3)/2,'ticketed');
    if(age<start+9)return move(lower,upper,(age-start-5)/4,'ticketed');
    const ready=start+9+4+Math.floor(seat/2)*3;
    if(age<ready)return move(upper,queue,(age-start-9)/(ready-start-9),'ticketed');
    const boarding=5*period-2.8+seat*.23;
    if(age<boarding)return {...queue,phase:'wait'};
    return move(queue,rider(r,seat,0),(age-boarding)/(5*period-boarding),'board');
  }
  if(age<start+5)return move(gate,wait,(age-start-3)/2,'ticketed');
  if(r.id==='cable')return {...wait,phase:age<5*period-5?'wait':'board'};
  const board=5*period-4.8+seat*.36;
  if(age<board)return {...wait,phase:'wait'};
  const entry=point(-.72+.48*seat,1);
  if(age<board+2)return move(wait,entry,(age-board)/2,'board');
  return move(entry,rider(r,seat,0),(age-board-2)/(5*period-board-2),'board');
}
