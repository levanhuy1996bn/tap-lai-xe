import {SIMULATION_RATE} from '../dat-clock.js';
import {islands} from './islands.js';

const seconds=3600/SIMULATION_RATE;
export const venues=[{x:-561,z:616,plaza:true},...islands];
export const launches=[
  // Plaza sightline faces north. Island beaches look east, boats sail to the west.
  [-561,57,488],[-810,59,830],[-983,66,620],[-808,62,404],
  [-1050,63,943],[-1250,70,752],[-1260,64,467],[-719,72,340]
];
export function festival(hour){
  const h=Math.floor(hour),time=(hour-h)*seconds;
  const active=h>=20&&h<=22&&time<seconds/2;
  return {day:hour>=8&&hour<19.5,open:hour>=19.5&&hour<23,active,time,
    // Keep families around for a few seconds after the last burst.
    crowd:hour>=19.5&&hour<23?(h===19||h<22&&time>=31?time-seconds:time):null};
}
// Launch time, horizontal offset, altitude adjustment, palette and pattern.
export const score=[
  [0,0,0,0,0],[1.35,-29,-12,1,1],[2,27,-6,2,0],[3.6,3,11,3,2],
  [5,-23,-8,4,0],[5.4,23,-8,4,0],[6.9,0,12,1,1],[8,-32,0,2,2],
  [8.6,30,3,3,2],[9.8,0,6,0,0],[11,-26,-9,3,1],[11.2,26,-9,1,1],
  [12.5,0,11,4,2],[13.8,-38,-8,0,0],[14.1,38,-8,0,0],
  [14.8,-18,7,1,1],[15,18,7,2,1],[15.7,0,15,0,2]
];
export const fuse=1.2;
export function boom(hour,p){
  const {active,time}=festival(hour);
  if(!active||!p||p.x> -300)return 0;
  let volume=0;
  for(const [x,y,z] of launches){
    const d=Math.hypot(p.x-x,y-(p.ride?.height??0),p.z-z);
    if(d>390)continue;
    for(const [start] of score){
      const age=time-start-fuse-d/343;
      if(age<0)break;
      if(age<1.4)volume+=Math.exp(-age*4)*(1-d/390);
    }
  }
  return Math.min(.85,volume);
}
export function groupPose(venue,i,clock,t){
  const row=Math.floor(i/2),side=i%2?1:-1;
  if(clock===null&&i>1)return;
  const play=i<2&&(clock===null||clock<0||clock>20);
  // Two groups stay and play between shows. The others walk out then rejoin.
  const arrival=clock+6-i*.6,leave=clock-19-i*.68;
  const distance=i<2?0:Math.max(0,-arrival,leave)*1.48;
  if(distance>14)return;
  const travel=distance>0;
  const x=venue.x+(venue.plaza?side*2.37:28-row*.85-distance*.42);
  // Approach via the clear sand in front of the deckchairs.
  const z=venue.z+(venue.plaza?row*3.42+distance:side*(2.2+row*2.56+distance*.85));
  const yaw=(venue.plaza?0:-Math.PI/2+(travel?side*1.1:0))+(travel&&leave>0?Math.PI:0);
  return {x,z,yaw,travel,game:play?(i?'selfie':'ball'):null,cheer:!travel&&clock>fuse&&clock<19,
    family:i%3!==1,phase:t*2.8+i*1.73};
}
