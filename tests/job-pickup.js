import {guestAction} from '../src/game/career.js';
import {reliefStops} from '../src/game/coach-route.js';

export function pickupAndStop(profile,key,id,stop,goal=stop,drop=stop){
  if(profile.active.routeStep==null)return guestAction(profile,'pickup',key,id,stop,goal);
  let p=profile;
  for(let i=0;i<5;i++)p=guestAction(p,'coach_step',String(i),'step'+i,stop,goal);
  p=guestAction(p,'pickup',key,id,stop,goal);
  const mid=reliefStops[p.active.start];
  p=guestAction(p,'coach_step','6','mid',{...mid,speed:0},stop);
  return guestAction(p,'coach_step','7','bags',{...stop,x:drop.x,z:drop.z},drop);
}
