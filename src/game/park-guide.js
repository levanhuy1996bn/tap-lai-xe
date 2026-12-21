import {counters,stationPoint} from './winter-guests.js';
import {snowStop,snowPark} from './winter.js';
import {resortStop} from './resort.js';
import {districts,inArcade} from './lotus-park.js';
import {waterAt} from './aqua.js';

export const zones=['Sân tuyết',...districts.map(d=>d.name),'Công viên nước','Vườn thú & Thủy cung'];
export const parkPlaces=counters.map((r,index)=>{
  const q=stationPoint(r,-5,-8.5);
  const zone=r.wildlife?7:r.lane?6:r.zone?1+districts.indexOf(r.zone):0;
  return {id:r.id,name:r.name,zone,number:String(index+1).padStart(2,'0'),
    x:snowPark.x+q.x,z:snowPark.z+q.z,price:r.id==='entrance'?300000:r.id==='cable'?50000:10000};
});
export function parkDestination(place){
  return {...(place.zone>=4?resortStop.stop:snowStop),park:place};
}
const metres=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const left=-623,top=254,width=115,height=750;
const key=(x,z)=>(z-top)*width+x-left;
function inside(x,z){
  return Math.abs(x-snowPark.x)<=40&&Math.abs(z-snowPark.z)<=65||
    (x<=-530&&inArcade(x,z))||x>=-542&&x<=-511&&Math.abs(z-628)<=4||
    x>=-542&&x<=-526&&Math.abs(z-320)<=9;
}

// Flood once from the chosen queue. Each cell points to the next metre of path.
export function parkPaths(route,place){
  const next=new Int32Array(width*height).fill(-1);
  const queue=new Int32Array(next.length);
  for(let z=top;z<top+height;z++)for(let x=left;x<left+width;x++){
    if(!inside(x,z)||waterAt(x,z,0))next[key(x,z)]=-2;
  }
  for(const o of [...route.objects,...route.branchRails]){
    const b=o.footprint;
    if(!b)continue;
    const w=Math.abs(b.cos)*b.halfLength+Math.abs(b.sin)*b.halfWidth+.36;
    const h=Math.abs(b.sin)*b.halfLength+Math.abs(b.cos)*b.halfWidth+.36;
    if(b.x+w<left||b.x-w>=left+width)continue;
    for(let z=Math.max(top,Math.ceil(b.z-h));z<=Math.min(top+height-1,b.z+h);z++)
      for(let x=Math.max(left,Math.ceil(b.x-w));x<=Math.min(left+width-1,b.x+w);x++)
        next[key(x,z)]=-2;
  }
  let head=0,tail=0;
  for(let x=Math.floor(place.x);x<=Math.ceil(place.x);x++)
    for(let z=Math.floor(place.z);z<=Math.ceil(place.z);z++){
      const k=key(x,z);
      if(next[k]===-1){next[k]=k;queue[tail++]=k}
    }
  const steps=[width,-width,1,-1];
  while(head<tail){
    const k=queue[head++];
    for(const delta of steps){
      const j=k+delta;
      if(next[j]===-1){next[j]=k;queue[tail++]=j}
    }
  }
  return p=>{
    const start={x:p.x,z:p.z};
    if(metres(p,place)<3)return {points:[start],metres:metres(p,place),arrived:true};
    let k=-1,best=6;
    for(let z=Math.round(p.z)-5;z<=Math.round(p.z)+5;z++)
      for(let x=Math.round(p.x)-5;x<=Math.round(p.x)+5;x++){
        if(x<left||x>=left+width||!(next[key(x,z)]>=0))continue;
        const d=Math.hypot(x-p.x,z-p.z);
        if(d<best){best=d;k=key(x,z)}
      }
    if(k<0)return null;
    const points=[start];
    let direction=0;
    while(true){
      const delta=next[k]-k;
      if(delta!==direction){
        const point={x:left+k%width,z:top+Math.floor(k/width)};
        if(metres(start,point)>.9)points.push(point);
      }
      if(!delta)break;
      direction=delta;k=next[k];
    }
    if(metres(points.at(-1),place)>.01)points.push(place);
    return {points,metres:points.slice(1).reduce((sum,q,i)=>sum+metres(q,points[i]),0)};
  };
}
