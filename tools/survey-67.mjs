import {careerRun,initialProfile} from '../src/game/career.js';
import {datPoint} from '../src/dat-geometry.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {parkPoint} from '../src/game/parks.js';
import {findPickup} from '../src/game/taxi-pickup.js';
const {route:r,car}=careerRun(initialProfile());
const all=[...r.objects,...r.branchRails,...r.personalGarage.obstacles].filter(o=>o.lotId!=="city/bac-thanh"&&o.footprint&&o.x<750);
const sites=[...r.places,...r.cityLots.filter(o=>!o.north),...r.parks];
let candidates=[];
for(const [i,road] of r.sideRoads.entries()){
 if(!['street','connector','lab-street'].includes(road.kind)||road.width<3||road.length<45)continue;
 for(let at=24;at<road.length-17;at+=2)for(const side of [-1,1]){
  const p=datPoint(road,at,side*(road.width+17));
  if(p.x>620||p.x<0||p.z>110||p.z< -510)continue;
  if(side>0)p.angle+=Math.PI;
  const center=parkPoint(p,0,4.5),box=rectangleFootprint(center.x,center.z,p.angle,22,22);
  if(sites.some(o=>Math.hypot(o.x-center.x,o.z-center.z)<30))continue;
  const hits=all.filter(o=>Math.abs(o.x-center.x)<50&&Math.abs(o.z-center.z)<50&&overlapsFootprint(o.footprint,box));if(hits.some(o=>!['building','tree'].includes(o.kind)))continue;
  let flat=true;
  for(let x=-10;x<=10;x+=2)for(let z=-6;z<=15;z+=2){
   const q=parkPoint(p,x,z);
   if(r.pavement(q,{margin:1})||Math.abs(r.terrainAt(q.x,q.z)-r.heightAt(p.x,p.z))>.1)flat=false;
  }
  if(flat)candidates.push({i,at,side,p,hits:hits.map(o=>o.kind).join(','),dist:200*hits.length+Math.hypot(p.x-390,p.z+113)});
 }
}
console.log(candidates.length);
for(const {i,at,side,p,hits} of candidates.filter(c=>Math.abs(c.p.angle)<.001).sort((a,b)=>a.dist-b.dist).slice(0,6)){
 const stop=parkPoint(p,0,16.25),taxi=findPickup(r,car,stop);
 console.log(i,at,side,p.x.toFixed(1),p.z.toFixed(1),p.angle.toFixed(2),taxi?.gap.toFixed(1),hits);
}
