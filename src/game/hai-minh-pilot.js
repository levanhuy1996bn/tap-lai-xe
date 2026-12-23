// Isolated 64.2 experiment. Coordinates in metres, with each region's own
// coastline facing the channel. No registration in the production world.
export const span=6400;
export const strip={x:-1440,z:-800,length:480,width:36};
export const existing={x:1120,z:-867,length:230,width:28};
export const routes={
  car:{label:'Xe khách',x:-640,z:0,speed:24},
  boat:{label:'Tàu khách',x:-765,z:940,speed:12},
  plane:{label:'Máy bay',x:strip.x+strip.length/2,z:strip.z,speed:65}
};
export const localX=(x,region)=>region===0?x:-span-x;
export function sample(kind,t,reverse=false){
  const r=routes[kind];
  if(!r||!Number.isFinite(t)||t<0||t>1)throw Error('Invalid route sample');
  const length=span+2*r.x;
  const u=reverse?1-t:t;
  const x=r.x-u*length,region=Number(x< -span/2);
  const d=Math.min(u,1-u)*length;
  // A raised deck, a waterline and a simplified ground roll / climb.
  const y=kind==='car'?3+Math.min(15,d*.04):kind==='boat'?0:
    3+Math.min(165,Math.max(0,d-340)*.14);
  return {x,z:r.z,y,region,localX:localX(x,region),metres:length*t};
}
export function departure(kind,reverse=false){
  if(!Object.hasOwn(routes,kind))throw Error('Invalid vehicle');
  return {kind,reverse,t:0};
}
export function advance(trip,seconds){
  const r=routes[trip.kind];
  if(!Number.isFinite(seconds)||seconds<0)throw Error('Invalid step');
  return {...trip,t:Math.min(1,trip.t+seconds*r.speed/(span+2*r.x))};
}
// Loading is deliberately synchronous to measure the worst interruption.
// Drop the old region before requesting the new one. Keep trip data separate.
export function regionCache(mode,load){
  if(!['both','swap'].includes(mode))throw Error('Invalid mode');
  const live=new Map();
  return {
    enter(region){
      if(mode==='swap'&&!live.has(region))live.clear();
      for(const id of mode==='both'?[0,1]:[region])if(!live.has(id))live.set(id,load(id));
      return live.get(region);
    },
    count:()=>live.size
  };
}
