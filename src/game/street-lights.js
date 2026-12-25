import {datPoint} from '../dat-geometry.js';
import {datPavementIndex} from '../dat-streets.js';

// Keep the scenery independent of collision checkpoints and saved routes.
const grids=new WeakMap();
export function streetGrid(route,mainWidth){
  if(!grids.has(route))grids.set(route,buildGrid(route,mainWidth));
  return grids.get(route);
}
function buildGrid(route,mainWidth){
  const cells=new Map(),blocks=new Map();
  const key=(x,z)=>Math.floor(x/64)+':'+Math.floor(z/64);
  function insert(map,p){
    const id=key(p.x,p.z);
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(p);
  }
  function clear(p,margin){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const bucket=blocks.get(key(p.x+i*64,p.z+j*64));
      if(bucket?.some(o=>{
        const dx=o.x-p.x,dz=o.z-p.z,f=o.footprint;
        if(f)return Math.abs(dx*f.cos+dz*f.sin)<f.halfLength+margin&&Math.abs(dz*f.cos-dx*f.sin)<f.halfWidth+margin;
        return dx*dx+dz*dz<(margin+o.radius)**2;
      }))return false;
    }
    return true;
  }
  for(const o of route.objects){
    const lamp=o.kind==='pole'||o.kind==='traffic';
    if(lamp)insert(cells,{x:o.x,z:o.z});
    if(o.footprint||lamp)insert(blocks,{x:o.x,z:o.z,radius:9,footprint:lamp?null:o.footprint});
  }
  for(const place of [...route.places??[],...route.parks??[],...route.cityLots??[]]){
    if(place.stop)insert(blocks,{...place.stop,radius:3});
    insert(blocks,{...place,radius:place.feature?13:5});
  }
  for(const {junction:j} of route.churches??[]){
    if(j)for(const side of [-1,1])insert(blocks,{x:j.x+j.dir*9,z:j.z+side*7,radius:3});
  }
  const paved=route.pavement??datPavementIndex(route,mainWidth);
  for(const road of [route.main,...route.sideRoads]){
    if(road.kind==='trail'||road.scenic==='hai-van-tunnel')continue;
    const main=road===route.main;
    let side=1;
    for(let at=Math.min(9,road.length/2);at<road.length;){
      const width=main?mainWidth(route,at):road.width;
      const rural=!main&&width<3;
      const gap=rural?34:main?24:21;
      const mid=datPoint(road,at);
      const bend=Math.abs(Math.sin(datPoint(road,Math.min(road.length,at+gap)).angle-mid.angle))>.28;
      for(const sign of [side,-side]){
        const p=datPoint(road,at,sign*(width+1.25));
        if(route.churches?.some(c=>Math.abs(p.x-c.x)<21&&Math.abs(p.z-c.stop.z)<7))continue;
        if(paved(p,{margin:.75})||route.inBay?.(p)||!clear(p,.65))continue;
        const head=datPoint(road,at,sign*(width-.55));
        insert(cells,{...head,base:p,warm:!main,side:sign});
        insert(blocks,{...p,radius:11});
        side=-sign;
        break;
      }
      at+=bend?16:gap;
    }
  }
  return (actor,radius)=>{
    const result=[];
    const n=Math.ceil(radius/64);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
      const bucket=cells.get(key(actor.x+i*64,actor.z+j*64));
      if(bucket)for(const lamp of bucket){
        lamp.distance2=(actor.x-lamp.x)**2+(actor.z-lamp.z)**2;
        if(lamp.distance2<radius*radius)result.push(lamp);
      }
    }
    return result.sort((a,b)=>a.distance2-b.distance2);
  };
}
