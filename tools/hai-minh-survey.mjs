import {generateDatExploration} from '../src/dat.js';
import {frontierRoads} from '../src/dat-frontier.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {islands,yachtPose,crossing} from '../src/game/islands.js';
import {coastX,cablePoints} from '../src/game/sky-loop.js';
import {lakeSites} from '../src/game/lake-life.js';
import {routes,strip,existing,sample,span} from '../src/game/hai-minh-pilot.js';

export function buildRegion(id){
  return generateDatExploration(id?'hai-minh':'vdo3',['city','industry','plains','coast']);
}
const round=x=>Math.round(x*100)/100;
const xy=p=>[round(p.x),round(p.z)];
export function scan(w,r){
  const box=rectangleFootprint(r.x,r.z,0,r.length,r.width);
  const hit=o=>o.footprint&&overlapsFootprint(o.footprint,box);
  const roads=frontierRoads(w.seed,{i:Math.round(r.x/320),j:Math.round(r.z/320)},w.sideRoads);
  const hits=roads.filter(road=>road.points.slice(1).some((p,i)=>{
    const a=road.points[i],dx=p.x-a.x,dz=p.z-a.z;
    return overlapsFootprint(box,rectangleFootprint((a.x+p.x)/2,(a.z+p.z)/2,
      Math.atan2(dz,dx),Math.hypot(dx,dz),2*road.width));
  })).map(r=>r.worldId);
  const ground=[];
  for(let x=-r.length/2;x<=r.length/2;x+=5)
    for(const z of [-r.width/2,0,r.width/2])ground.push(w.terrainAt(r.x+x,r.z+z));
  return {solid:w.objects.filter(hit).length,rails:w.branchRails.filter(hit).length,
    frontier:hits,min:round(Math.min(...ground)),max:round(Math.max(...ground))};
}
export function survey(w){
  const malls=w.cityLots.filter(a=>a.type==='mall');
  const labels=[...w.airport,...w.ports,...w.railway,...w.places.filter(p=>['vdo3:3:1','vdo3:1:1'].includes(p.id)),
    ...lakeSites.filter(p=>p.type==='mall'),...malls.map(p=>({...p,label:'TTTM Vịnh Sao'})),...islands,
    ...w.district.filter(p=>p.id==='sen-7')];
  const pier=w.places.find(p=>p.id==='vdo3:3:1');
  const approach=[];
  for(let d=0;d<=900;d+=5){
    const x=existing.x-existing.length/2-d;
    approach.push([d,round(w.terrainAt(x,existing.z)),round(3+d*.14)]);
  }
  const water={x:-750,z:520};
  const yachts=islands.map((_,i)=>{
    const crossings=[];
    for(let j=1;j<=crossing*10;j++){
      const a=yachtPose(i,(j-1)/10),b=yachtPose(i,j/10);
      if((a.z-water.z)*(b.z-water.z)<=0&&b.x<water.x)crossings.push(round(b.x));
    }
    return crossings;
  });
  return {seed:w.seed,bounds:w.bounds,roads:w.sideRoads.length,objects:w.objects.length,
    portInBay:pier?w.inBay(pier):null,airport:w.airport.map(xy),mall:malls.map(xy),
    landmarks:labels.map(p=>[p.label??p.name,...xy(p)]),
    original:scan(w,existing),proposed:scan(w,strip),approach,
    shore:round(coastX(routes.boat.z)),rejectedShore:round(coastX(water.z)),yachts,
    cable:round(Math.min(...cablePoints.filter(p=>p.x<water.x&&Math.abs(p.z-water.z)<10).map(p=>p.y))),
    roadGrid:[w.main,...w.sideRoads].map(r=>r.points.map(xy))};
}
export function inspectLeg(world,kind,region){
  const r=routes[kind],length=span/2+r.x;
  let min=Infinity,first=null,wet=0;
  const obstructions=new Set();
  const width={boat:10,plane:26,car:9}[kind];
  const corridor=rectangleFootprint(r.x-length/2,r.z,0,length,width);
  for(const o of [...world.objects,...world.branchRails])
    if(o.footprint&&overlapsFootprint(o.footprint,corridor))obstructions.add(o.name??o.kind??'rail');
  for(let d=0;d<=length;d+=5){
    const p=sample(kind,d/(length*2),region===1);
    for(const dz of [-width/2,0,width/2]){
      const {localX:x,y}=p,z=p.z+dz;
      const water=world.inBay({x,z});
      if(water)wet++;
      const gap=y-world.terrainAt(x,z);
      min=Math.min(min,gap);
      const island=kind==='boat'&&islands.some(a=>Math.hypot(a.x-x,a.z-z)<=46);
      if(!first&&(gap<(kind==='boat'?2:0)||island||kind==='boat'&&!water))first=[round(x),z];
    }
  }
  return {min:round(min),first,wet,obstructions:[...obstructions]};
}
