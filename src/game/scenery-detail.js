import {ahead} from './streaming.js';

// Smaller details leave first. Window surfaces, entrances and lit panels
// remain visible even when the camera looks back at the block.
export function partLevel(p){
  if(p.y<2.8&&p.d<.5&&p.w<.65)return 2;
  if(Math.min(p.h,p.w)<.145||p.y>2.8&&p.w<1.4)return 1;
  return 0;
}

export function frontageLevel(x,z,eye,lead,low,previous){
  const d=Math.min(Math.hypot(x-eye.x,z-eye.z),Math.hypot(x-lead.x,z-lead.z)+6);
  const near=(low?21:37)+(previous===2?6:0);
  const middle=(low?58:93)+(previous>=1?9:0);
  return d<near?2:d<middle?1:0;
}

export function trafficRadius(focus,bot,low){
  if(!low)return 160;
  const dx=focus.x-bot.x,dz=focus.z-bot.z;
  const closing=-(Math.sin(bot.yaw)*dx+Math.cos(bot.yaw)*dz);
  return closing>0&&bot.speed>1?155:125;
}

export function incomingRoad(roads,focus){
  const lead=ahead(focus);
  let best=roads[0],min=Infinity;
  for(const road of roads){
    for(const p of road.points){
      const d=(p.x-lead.x)**2+(p.z-lead.z)**2;
      if(d<min){min=d;best=road}
    }
  }
  return best;
}
