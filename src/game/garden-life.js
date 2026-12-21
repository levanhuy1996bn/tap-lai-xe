import {rectangleFootprint,overlapsFootprint} from '../driving.js';

export function nearGardenSeat(route,p){
  if(!p||p.bike||p.carrying||p.activity)return;
  const site=route.churches?.find(c=>Math.abs(c.x-p.x)<39&&Math.abs(c.z-p.z)<50);
  if(!site?.garden)return;
  let best,range=1.38;
  for(const {x,z,side} of site.garden.benches){
    const dx=p.x-site.x-x,dz=p.z-site.z-z;
    const gap=Math.hypot(Math.max(0,Math.abs(dx)-1.51),dz);
    if(gap>=range)continue;
    range=gap;
    best={garden:site.id,x:site.x+x+Math.max(-1.13,Math.min(1.13,dx)),
      z:site.z+z-side*.055,facing:side>0?0:Math.PI};
  }
  return best;
}

export function toggleGardenSeat(route,p){
  if(p?.activity?.seat?.garden){
    delete p.activity;
    return true;
  }
  const seat=nearGardenSeat(route,p);
  if(!seat)return false;
  // Keep the tested standing point in place for dismount, as for indoor pews.
  p.activity={seat};
  p.moving=p.running=false;
  p.yaw=seat.facing;
  return true;
}

// Sample clear patches on the paved ring rather than putting birds inside
// the beds, colonnades or ponds on individual sites.
export function flock(site){
  const birds=[];
  for(const pool of site.garden.pools){
    for(let i=0;i<6;i++){
      for(let j=0;j<24;j++){
        const a=(i*4+j)*Math.PI/12,r=pool.r+1.18;
        const x=pool.x+Math.sin(a)*r,z=pool.z+Math.cos(a)*r;
        if(birds.some(b=>Math.hypot(b.x-x,b.z-z)<1.1))continue;
        const patch=rectangleFootprint(site.x+x,site.z+z,0,1.55,1.55);
        if(site.walls.some(w=>overlapsFootprint(patch,w.footprint)))continue;
        birds.push({x,z,seed:birds.length*2.37,flight:-Infinity});
        break;
      }
    }
  }
  return birds;
}
export function birdPose(b,p,t){
  const d=Math.hypot(b.x-p.x,b.z-p.z);
  if(d<2.6&&t-b.flight>6){
    b.flight=t;
    const start=t*.62+b.seed;
    b.dx=.38*Math.sin(start);
    b.dz=.27*Math.cos(start);
    b.heading=Math.atan2(b.x+b.dx-p.x,b.z+b.dz-p.z);
  }
  const age=t-b.flight;
  if(age<5.6){
    const u=age/5.6,a=b.heading+u*Math.PI*2;
    const r=2.1+.33*Math.sin(b.seed);
    const lift=Math.sin(u*Math.PI);
    const end=(b.flight+5.6)*.62+b.seed;
    const dx=b.dx*(1-u)+.38*Math.sin(end)*u,dz=b.dz*(1-u)+.27*Math.cos(end)*u;
    return {x:b.x+dx+r*(Math.cos(b.heading)-Math.cos(a)),z:b.z+dz+r*(Math.sin(a)-Math.sin(b.heading)),
      y:.26+3.6*lift,yaw:a,wing:Math.sin(t*29+b.seed)*.87+.21,peck:0,step:0};
  }
  const a=t*.62+b.seed,walk=.38*Math.sin(a);
  return {x:b.x+walk,z:b.z+.27*Math.cos(a),y:.26,yaw:a+Math.PI/2,
    wing:0,peck:Math.max(0,Math.sin(t*3.2+b.seed))**4,step:.039*Math.sin(11*t+b.seed)};
}
