import {stepFamilies} from './school-traffic.js';
import {shopX,shopZ,shopBlocks} from './gift-shop.js';
import {shrineZ,shrineBlocks} from './shrine.js';
import {schoolPlan,schoolX,schoolZ,schoolSchedule} from './preschool.js';
import {parishHouses} from './parish-houses.js';
import {grounds,roadOffset} from './church-grounds.js';
import {architecture} from './church-architecture.js';
import {parishPlan} from './parish-plan.js';
import {path} from '../exam-layout.js';
import {datPavementIndex} from '../dat-streets.js';
import {rectangleFootprint} from '../driving.js';

// Local origin at the threshold. All forecourts face the positive Z axis.
function parish({id,name,x,roadZ,style,lot,connector}){
  const width=style==='anh-sao'?9.5:style==='an-binh'?7:6,y=0;
  const z=roadZ-roadOffset;
  const site={id,style,lot,connector,label:'Nhà thờ '+name,name,x,z,y,width,stop:{x,z:roadZ,label:'Nhà thờ '+name},icon:'✝',color:'#80374a',open:0};
  const obstacles=[];
  const add=(dx,dz,w,d)=>obstacles.push({name:site.label,x:x+dx,z:z+dz,
    footprint:rectangleFootprint(x+dx,z+dz,0,w,d)});
  add(0,-22,width*2,.5);

  for(const s of [-1,1]){
    add(s*width,-11,.45,22);
    add(s*(width+1.6)/2,0,width-1.6,.6);
    // Front jambs and projecting pilasters leave the central aisle clear.
    add(s*2.23,.49,1.23,.64);
    if(['duc-ba','fatima','thanh-phero','kito-vua'].includes(id)){
      for(const x of [3.12,4.56])add(s*x,.79,.84,.86);
    }
    if(id==='anh-sao'||id==='thanh-giuse')add(s*3.73,.53,1.77,.7);
    if(id==='thanh-giuse')add(s*6.27,.05,1.16,1.35);
    add(s*16.7,-11.2,2,20);
    add(s*7,7,3,8);
  }
  site.garden={benches:[],pools:[],trees:[]};
  grounds(site,(dx,dz,w,d,low=false,angle=0)=>{
    const px=x+dx,pz=z+dz;
    obstacles.push({name:site.label,x:px,z:pz,low,footprint:rectangleFootprint(px,pz,-angle,w,d)});
  },null,site.garden);
  // The central Nam Định tower spans the entrance, supported on its jambs.
  if(id!=='nam-dinh')for(const [dx,dz,size] of architecture[id].towers)add(dx,dz,size,size);
  for(const [dx,dz,w,d,low] of shrineBlocks){
    add(dx,shrineZ+dz,w,d);
    obstacles.at(-1).low=!!low;
  }
  for(const [dx,dz,w,d,low] of shopBlocks){
    add(shopX+dx,shopZ+dz,w,d);
    obstacles.at(-1).low=!!low;
  }
  schoolPlan(id,(dx,dz,w,d,height)=>{
    add(schoolX+dx,schoolZ+dz,w,d);
    obstacles.at(-1).low=height<1.3;
  });
  site.pews=[];
  const outer=style==='anh-sao'?4.45:width-1.76;
  const inner=1.58;
  for(const sign of [-1,1]){
    for(let row=0;row<7;row++){
      const dx=sign*(outer+inner)/2,dz=-4.25-row*1.78;
      const length=outer-inner;
      site.pews.push({dx,dz,length});
      add(dx,dz,length,.64);
      obstacles.at(-1).low=true;
    }
    if(style==='anh-sao')for(const dz of [-5.8,-9.5,-13.2,-16.9,-20.6])add(sign*5.5,dz,.85,.85);
  }
  add(0,-19.6,width*2,4.05);
  add(2.78,-17.45,.92,.86);
  site.walls=obstacles;
  site.gate={name:site.label,footprint:rectangleFootprint(x,z,0,3.2,.55)};
  site.houses=parishHouses(site);
  site.vehicles=[...obstacles,site.gate,...site.houses.map(h=>({
    name:h.title,x:h.x,z:h.z,footprint:rectangleFootprint(h.x,h.z+1,0,2*h.half,18)
  }))];
  site.vehicles.push({name:'Cửa hàng lưu niệm',x:x+shopX,z:z+shopZ,footprint:rectangleFootprint(x+shopX,z+shopZ,0,12,12)});
  site.vehicles.push({name:'Cổng trường',x:x+schoolX,z:z+schoolZ+10.5,
    footprint:rectangleFootprint(x+schoolX,z+schoolZ+10.5,0,4,.4)});
  site.closedWalls=[...obstacles,site.gate];
  site.familyCars=[-8,8,-4,4].map(dx=>{
    const px=x+schoolX+dx,pz=z+schoolZ+16.96;
    return {name:'Xe phụ huynh',x:px,z:pz,footprint:rectangleFootprint(px,pz,0,1.88,4)};
  });
  return site;
}
export function installChurches(world,widthAt){
  const sites=world.churches=parishPlan.map(parish);
  if(!world.sideRoads)return;
  for(const site of sites){
    site.y=world.heightAt(site.x,site.z);
    const road=world.sideRoads.find(r=>r.worldId===site.connector);
    const {x,z}=site.stop;
    const i=road.points.findIndex((p,j)=>j>0&&(road.points[j-1].z-z)*(p.z-z)<=0);
    const a=road.points[i-1],b=road.points[i];
    const start=a.x+(z-a.z)*(b.x-a.x)/(b.z-a.z);
    const dir=Math.sign(x-start);
    site.junction={x:start,z,dir};
    const spur=path('world-road',null,[[start,z],[x+24*dir,z],[x+24*dir,z+21],[x-20*dir,z+21],[x-20*dir,z]]);
    world.sideRoads.push({...spur,width:4.5,parishId:site.id});
  }
  // Open only the mouth of each new junction. No buildings or scenery are removed.
  world.branchRails=world.branchRails.filter(o=>!sites.some(({junction:j})=>
    Math.abs(o.z-j.z)<7&&Math.abs(o.x-j.x)<9&&(o.x-j.x)*j.dir>0));
  world.pavement=datPavementIndex(world,widthAt);
}
export const inChurchLot=(sites,o)=>sites?.some(({lot})=>
  o.x>=lot.left&&o.x<=lot.right&&o.z>=lot.top&&o.z<=lot.bottom);
export function churchSolids(route,point,walking=false){
  const site=route.churches?.find(p=>Math.abs(point.x-p.x)<96&&Math.abs(point.z-p.z)<80);
  return site&&(walking?(site.open>.78?site.walls:site.closedWalls):site.vehicles);
}
export function stepChurchDoors(route,person,dt,car){
  const schedule=car&&schoolSchedule(car);
  for(const p of route.churches??[]){
    if(schedule&&p.familyCars)stepFamilies(p,schedule,car,person);
    const near=p.welcome||p.atDoor||person&&!person.bike&&Math.abs(person.x-p.x)<3.5&&Math.abs(person.z-p.z)<(p.open?6:5);
    p.open=Math.min(1,Math.max(0,p.open+dt*(near?1.9:-1.2)));
  }
}

// The avatar uses the same visual seat as park benches. Its standing position
// stays in the aisle, so getting up never places a walker inside the woodwork.
export function nearbyPew(route,p){
  if(!p||p.bike||p.carrying)return;
  const site=route.churches?.find(c=>Math.abs(p.x-c.x)<c.width&&p.z<c.z&&p.z>c.z-17);
  if(!site)return;
  let best,range=.96;
  for(const pew of site.pews){
    const {dx,dz,length}=pew;
    const offset=p.x-site.x-dx;
    const gap=Math.hypot(Math.max(0,Math.abs(offset)-length/2),p.z-site.z-dz);
    if(gap>=range)continue;
    range=gap;
    const edge=length/2-.46;
    let target=dx+Math.max(-edge,Math.min(edge,offset));
    if(site.people?.some(a=>a.pew===pew&&Math.abs(target-a.seat)<.73))
      target=dx-Math.sign(dx)*edge;
    best={x:site.x+target,z:site.z+dz,facing:0,church:site.id,center:site.x};
  }
  return best;
}
export function togglePew(route,p){
  if(p?.activity?.seat?.church){delete p.activity;return true}
  const seat=nearbyPew(route,p);
  if(!seat)return false;
  p.activity={seat};
  p.moving=p.running=false;
  return true;
}
