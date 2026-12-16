import {datPoint} from '../dat-geometry.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';

export const trees=[[-11,-7],[-11,0],[-11,7],[-5,7],[5,7],[11,7],[11,-7],[6,-7],[-6,-7]];
export const benches=[[-6,-4],[-6,4],[5,5]];
export const lights=[[-1,-7],[-1,7],[10,0]];
export function parkPoint(p,x,z){
  const c=Math.cos(p.angle),s=Math.sin(p.angle);
  return {x:p.x+x*c-z*s,z:p.z+x*s+z*c};
}
function clear(world,p){
  const area=rectangleFootprint(p.x,p.z,p.angle,28,22);
  if(world.places.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<29))return false;
  if(world.objects.some(o=>Math.abs(o.x-p.x)<28&&Math.abs(o.z-p.z)<28&&
    (o.footprint?overlapsFootprint(area,o.footprint):true)))return false;
  if(world.branchRails.some(o=>Math.abs(o.x-p.x)<28&&Math.abs(o.z-p.z)<28&&overlapsFootprint(area,o.footprint)))return false;
  const h=world.heightAt(p.x,p.z);
  for(let i=-13;i<=13;i+=2)for(let j=-10;j<=10;j+=2){
    const pt=parkPoint(p,i,j);
    if(world.pavement(pt,{margin:3})||world.inBay?.(pt)||Math.abs(world.terrainAt(pt.x,pt.z)-h)>.09)return false;
  }
  return true;
}
export function addParks(world){
  world.parks=[];
  for(const [i,sector] of world.sectors.entries()){
    if(sector.route.biome!=='city')continue;
    const key=world.firstSector+i;
    let count=0;
    for(let d=55;d<sector.route.main.length-38;d+=19){
      const at=sector.at+d;
      const side=(key+count)%2?1:-1;
      let p;
      for(const offset of [30,-30,46,-46,62,-62]){
        const point=datPoint(world.main,at,side*offset);
        if(clear(world,point)){p=point;break}
      }
      if(!p)continue;
      const court=(key+count)%2===0;
      const feature=['fountain','pond','football','badminton'][((key+2*Math.floor(key/4)+count)%4+4)%4];
      const park={...p,feature,ground:world.heightAt(p.x,p.z),id:'park/'+key+'/'+d,label:court?'Công viên · Sân bóng rổ':'Công viên · Sân chơi',court,
        stop:{...parkPoint(p,0,0),approach:datPoint(world.main,at)},icon:'♣',color:'#197956'};
      park.label+=' · '+({pond:'Hồ sen',football:'Bóng đá mini',badminton:'Cầu lông',fountain:'Đài phun nước'})[feature];
      world.parks.push(park);
      function obstacle(name,x,z,w,h){
        const pt=parkPoint(p,x,z);
        world.objects.push({...pt,name,at,angle:p.angle,kind:'park-prop',parkId:park.id,
          footprint:rectangleFootprint(pt.x,pt.z,p.angle,w,h)});
      }
      trees.forEach(([x,z])=>obstacle('cây xanh',x,z,.46,.46));
      benches.forEach(([x,z])=>obstacle('ghế đá',x,z,2.3,.62));
      lights.forEach(([x,z])=>obstacle('đèn công viên',x,z,.21,.21));
      obstacle('thùng rác',-1.8,6,.55,.55);
      if(feature==='pond')for(const s of [-1,1])obstacle('hồ sen',-6,s*1.9,8.5,2.3);
      if(feature==='badminton')obstacle('lưới cầu lông',-6,0,.15,5.4);
      if(feature==='football')for(const s of [-1,1])obstacle('khung thành',-6+s*4,0,.55,2.4);
      if(feature==='fountain')obstacle('đài phun nước',-6,0,3.6,3.6);
      if(court)obstacle('trụ bóng rổ',9,0,.25,.25);
      else{
        obstacle('vòng quay',9,2,2.5,2.5);
        obstacle('cầu trượt',5,-2,5.8,1.6);
        obstacle('xích đu',5.5,2,4.6,1.9);
      }
      count++;
      d+=95;
    }
  }
}
