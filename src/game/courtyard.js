import {branch} from './bank.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';
import {landscapeAt} from '../dat-landscape.js';

const kinds=['Home','Loft','Court','Shop','Garden','Studio'];
export function houseStyle(i,side){
 return kinds[[0,2,1,3,4,5,2,4,0,5,3,1][((i+(side>0?3:0))%12+12)%12]];
}
const layouts=new WeakMap();
export const activeLots=new WeakSet();
export function lots(route){
 if(layouts.has(route))return layouts.get(route);
 const result=new Map();
 layouts.set(route,result);
 if(!route.exploration)return result;
 const cells=new Map();
 const buildings=route.objects.filter(o=>o.kind==='building');
 const cell=x=>Math.floor(x/32);
 for(const road of [route.main,...route.sideRoads]){
   for(let i=1;i<road.points.length;i++){
     const a=road.points[i-1],b=road.points[i];
     const pair=[a,b,road];
     for(let x=cell(Math.min(a.x,b.x)-24);x<=cell(Math.max(a.x,b.x)+24);x++)
       for(let z=cell(Math.min(a.z,b.z)-24);z<=cell(Math.max(a.z,b.z)+24);z++){
         const key=x+':'+z;
         if(!cells.has(key))cells.set(key,[]);
         cells.get(key).push(pair);
       }
   }
 }
 const beside=nearbyIndex(buildings),rails=nearbyIndex(route.branchRails);
 for(const o of buildings){
   if(!(o.villageHouse||((o.name==='nhà'||o.frontage)&&o.height<7)))continue;
   const biome=landscapeAt(route,o.x,o.z);
   if(!o.villageHouse&&biome==='industry')continue;
   // Keep service frontages and overlapping legacy plots out of the walkable set.
   if(route.seed==='vdo3'&&Math.abs(o.x-branch.x)<4&&Math.abs(o.z-branch.z)<8)continue;
   if(beside(o).some(b=>b!==o&&Math.abs(b.x-o.x)<12&&Math.abs(b.z-o.z)<12&&overlapsFootprint(b.footprint,o.footprint)))continue;
   const neighbors=[];
   for(const lot of result.values()){
     if(Math.abs(lot.x-o.x)>30)continue;
     const d=Math.hypot(lot.x-o.x,lot.z-o.z);
     if(d<30)neighbors.push({d,kind:lot.kind});
   }
   const avoid=neighbors.sort((a,b)=>a.d-b.d).slice(0,3);
   const variant=Math.floor(Math.abs(o.x*71+o.z*43));
   const styles=biome==='coast'?['Studio','Court','Shop','Garden']:biome==='highlands'?['Loft','Home','Garden','Court']:kinds;
   const kind=o.region?styles[variant%styles.length]:kinds.map((_,i)=>kinds[(i+Math.floor(Math.abs(o.x*31+o.z*17)))%kinds.length]).find(k=>!avoid.some(n=>n.kind===k));
   let street,nearest=24,angle=o.angle;
   const c=Math.cos(angle),s=Math.sin(angle);
   for(const [a,b,road] of cells.get(cell(o.x)+':'+cell(o.z))??[]){
       if(o.x<Math.min(a.x,b.x)-nearest||o.x>Math.max(a.x,b.x)+nearest||o.z<Math.min(a.z,b.z)-nearest||o.z>Math.max(a.z,b.z)+nearest)continue;
       const dx=b.x-a.x,dz=b.z-a.z;
       const t=Math.min(1,Math.max(0,((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz||1)));
       const x=a.x+t*dx-o.x,z=a.z+t*dz-o.z,d=Math.hypot(x,z);
       if(d<nearest){street=road;nearest=d;angle=o.angle+(-x*s+z*c<0?Math.PI:0)}
   }
   const w=o.footprint.halfLength/4.48,d=o.footprint.halfWidth/3.85;
   const palette=biome==='coast'?[0xc5f5ff,0xffe3ae,0xfffaf2]:o.villageHouse||biome==='plains'?
     [0xffe1ae,0xffefd1,0xf4f0d7]:[0xe2ecfa,0xffefd7,0xffd7c2,0xdbf3ec];
   const facade=palette[Math.floor(Math.abs(o.x*71+o.z*43))%palette.length];
   const curb=nearest-street?.width;
   const frontage=street&&street.category!=='express'&&curb>d*3.85&&curb<18?curb:0;
   const lot={kind,frontage,region:o.region??biome,variant,facade,x:o.x,z:o.z,angle:-angle,c:Math.cos(angle),s:Math.sin(angle),scale:[w,1,d],gate:false,door:false};
   const box=fitLot(lot);
   const approach=box(0,4.24,1.2,2);
   if(rails(o).some(r=>Math.abs(r.x-o.x)<12&&Math.abs(r.z-o.z)<12&&r.footprint&&overlapsFootprint(approach,r.footprint)))continue;
   result.set(o,lot);
 }
 return result;
}
// Everything within 12 m of a point, from 16 m cells, in the original order.
function nearbyIndex(items){
 const cells=new Map();
 for(const o of items){
   const i=Math.floor(o.x/16),j=Math.floor(o.z/16);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     const key=(i+a)+':'+(j+b);
     if(!cells.has(key))cells.set(key,[]);
     cells.get(key).push(o);
   }
 }
 return p=>cells.get(Math.floor(p.x/16)+':'+Math.floor(p.z/16))??[];
}
export function housingReport(route){
 const homes=lots(route),regions=new Map();
 for(const o of route.objects){
   if(o.kind!=='building'||!(o.villageHouse||o.frontage||o.name==='nhà'))continue;
   const home=homes.get(o),key=o.region??landscapeAt(route,o.x,o.z);
   if(!regions.has(key))regions.set(key,{open:0,background:0,checkAccess:0,upper:0});
   const count=regions.get(key);
   if(!home){count.background++;continue}
   count.open++;
   if(tallLot(home))count.upper++;
   // Flag a blocked straight approach separately from buildings without a model.
   const start=home.scale[2]*3.85,end=home.frontage;
   const centre=(start+end)/2;
   const path=end>start&&rectangleFootprint(home.x-home.s*centre,home.z+home.c*centre,-home.angle,.8,end-start);
   const blocks=b=>b!==o&&b.footprint&&Math.abs(b.x-home.x)<30&&Math.abs(b.z-home.z)<30&&overlapsFootprint(path,b.footprint);
   if(!path||route.branchRails.some(blocks)||route.objects.some(blocks))count.checkAccess++;
 }
 return regions;
}
export function atLot(route,p){
 if(!p||p.bike||p.ride||p.activity||!route.exploration)return;
 for(const lot of lots(route).values()){
   const dx=p.x-lot.x,dz=p.z-lot.z;
   if(Math.abs(dx)>8||Math.abs(dz)>8||!activeLots.has(lot))continue;
   const x=(dx*lot.c+dz*lot.s)/lot.scale[0],z=(-dx*lot.s+dz*lot.c)/lot.scale[2];
   if(Math.abs(x)>4.15||z< -3.55||z>5.3)continue;
   return lotPrompt(lot,x,z,p);
 }
}

export const tallLot=lot=>['Loft','Shop','Studio'].includes(lot.kind);
export function fitLot(lot){
   const {kind,angle,scale:[w,,d]}=lot;
   lot.c=Math.cos(angle);lot.s=-Math.sin(angle);
   const box=(x,z,l,b)=>rectangleFootprint(lot.x+x*w*lot.c-z*d*lot.s,lot.z+x*w*lot.s+z*d*lot.c,-angle,l*w,b*d);
   const sign=['Home','Loft','Garden','Studio'].includes(kind)?1:-1;
   lot.walls=[box(0,-3.55,8,.18),box(sign*3,-1.8,1.22,2.66),box(-sign*3.37,-2.5,.7,1.56)];
   if(tallLot(lot))lot.walls=[box(0,-2.85,8,1.26),box(3.17,-.58,1.04,1.95),box(-3.33,-.53,.71,1.8)];
   if(['Studio','Garden'].includes(kind))for(const side of [-1,1])lot.walls.push(box(3*side,2.82,1.29,.46));
   for(const a of [-1,1])lot.walls.push(box(a*4.29,0,.18,7.6),box(a*3.9,-1.2,.2,4.7),box(a*2.45,1.1,3.1,.25),box(a*2.7,3.65,3.4,.26),box(a*(kind==='Court'?2.21:3.52),2.04,.15,.15));
   lot.gateBox=box(0,3.46,2.06,.12);
   lot.doorBox=box(0,1.07,1.82,.12);
   return box;
}
export function lotPrompt(lot,x,z,p){
 const upper=!!p.lotUpper;
 if(p.lotClimb)return {lot,x,z};
 if(tallLot(lot)&&z<-.48&&Math.abs(x)<2.58){
   return {lot,x,z,key:'stairs',label:upper?'Xuống tầng trệt':'Lên tầng 2'};
 }
 if(upper)return {lot,x,z};
 const key=z>2.265?'gate':'door';
 const gap=Math.abs(z-(key==='gate'?3.46:1.07))*lot.scale[2];
 const action=Math.abs(x)<1.4&&gap<1.52&&(!lot[key]||gap>.51);
 return {lot,x,z,key,label:action?(lot[key]?'Đóng ':'Mở ')+(key==='gate'?'cổng':'cửa nhà'):null};
}
export function useEntry(entry,p){
 if(!entry?.label)return;
 const {lot,x,z,key}=entry;
 if(key==='stairs')p.lotClimb={x,z,t:0,down:!!p.lotUpper};
 else lot[key]=!lot[key];
}
export function upperClear(x,z){
 return x>=-1.56&&x<=2.35&&z>=-1.56&&z<=-.18;
}
export function setLocal(lot,p,x,z){
 p.x=lot.x+x*lot.c*lot.scale[0]-z*lot.s*lot.scale[2];
 p.z=lot.z+x*lot.s*lot.scale[0]+z*lot.c*lot.scale[2];
}
export function stepLot(lot,p,dt){
 const c=p.lotClimb;
 if(!c)return;
 if(!lot){delete p.lotUpper;delete p.lotClimb;delete p.lotLift;return}
 const dir=c.down?-1:1;
 const stops=[[c.x,c.z,0],[-2.34*dir,-1.62,0],[-2.55*dir,-2.72,0],[2.55*dir,-2.72,1],[2.34*dir,-1.62,1],[0,-1.15,1]];
 const lengths=[Math.hypot(c.x+2.34*dir,c.z+1.62),1.14,6.3,1.14,2.4];
 c.t+=dt*2.24;
 let d=c.t,i=0;
 while(i<5&&d>=lengths[i])d-=lengths[i++];
 const done=i===5;
 if(done){i=4;d=lengths[i]}
 const [x,z]=stops[i],[u,v]=stops[i+1],f=d/lengths[i];
 const localX=x+(u-x)*f;
 setLocal(lot,p,localX,z+(v-z)*f);
 p.lotLift=3.33*(i<2?Number(c.down):i>2?Number(!c.down):Math.min(1,Math.max(0,(localX+2.16)/4.32)));
 p.moving=!done;p.distance=(p.distance||0)+dt*2.24;p.stride=p.distance*5.3;
 p.facing=lot.angle+Math.atan2(x-u,z-v);
 if(done){
   p.lotUpper=!c.down;p.yaw=lot.angle;p.facing=p.yaw;
   delete p.lotClimb;
   if(c.down){delete p.lotUpper;delete p.lotLift}
 }
}
