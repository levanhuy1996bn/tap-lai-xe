import {datPoint} from '../dat-geometry.js';
import {rectangleFootprint,overlapsFootprint} from '../driving.js';
import {parkPoint} from './parks.js';

export const citySites={
  flats:['Chung cư An Bình','A','#386c91'],
  cafe:['Cà phê Vòm Lá','☕','#89512e'],
  school:['Trường Tiểu học Ban Mai','H','#b64b33'],
  market:['Chợ Hoa Nắng','C','#b84930'],
  hospital:['Bệnh viện Hòa An','+','#197f88'],
  walk:['Phố đi bộ Ánh Trăng','★','#794993'],
  library:['Thư viện Ánh Dương','T','#255879'],
  mart:['Siêu thị Mầm Xanh','S','#368245'],
  night:['Chợ đêm Bến Trăng','Đ','#942759'],
  mall:['TTTM Vịnh Sao','V','#214273']
};
export const counters={school:'Cổng trường',library:'Đại học Ánh Dương · Thư viện',hospital:'Quầy tiếp đón',mall:'Sảnh mua sắm',flats:'Sảnh chung cư'};
export const hours={night:[17,24],mall:[9,22],school:[6,18],hospital:[0,24],market:[5,19],cafe:[6,22]};
export function cityOpen(type,hour){
  const range=hours[type];
  return !range||hour>=range[0]&&hour<range[1];
}
export function schedule(type){
  return type==='hospital'?'24/24':hours[type]?.join('–')+'h';
}
const kinds=Object.keys(citySites);
export const stalls=[[-6,2],[6,2],[-6,-2],[6,-2]];
export const carts=[[-6,4],[6,-4]];
export const tables=[[-5,3.7],[5,3.7]];
export const poles=[[-8,5],[8,5],[-8,-5],[8,-5]];
export function lobbyPosition(site,p){
  if(!p||site.north||!Object.hasOwn(counters,site.type))return;
  const dx=p.x-site.x,dz=p.z-site.z;
  if(Math.abs(dx)>6||Math.abs(dz)>6)return;
  const c=Math.cos(site.angle),s=Math.sin(site.angle);
  const x=dx*c+dz*s,z=-dx*s+dz*c;
  if(Math.abs(x)<1.68&&z>=-1.5&&z<2.95)return {x,z};
}
function lobbyWalls(site){
  const box=(x,z,w,d)=>{
    const q=parkPoint(site,x,z);
    return rectangleFootprint(q.x,q.z,site.angle,w,d);
  };
  return {site,walls:[box(0,-3.7,17,4.6),...[-1,1].map(s=>box(s*5.08,.55,6.84,3.9))],
    door:box(0,2.5,3.34,.06)};
}
function fixtures(type){
  if(type==='walk')return [
    ...poles.map(([x,z])=>['cột đèn lồng',x,z,.22,.22]),
    ...carts.map(([x,z])=>['xe hàng rong',x,z,2.6,1.45]),
    ...[[-6,-3],[6,3]].map(([x,z])=>['bồn hoa',x,z,3,1.6])
  ];
  if(type==='market'||type==='night')return [
    ...stalls.map(([x,z])=>['sạp chợ',x,z,4.5,2.6]),
    ...[-1,1].map(s=>['cổng chợ',s*4,5.5,.4,.4])
  ];
  return [[citySites[type][0],0,-2,type==='cafe'?12:17,8],
    ...(type==='cafe'?tables.map(([x,z])=>['bàn cà phê',x,z,3,1.65]):
       [-1,1].map(s=>['bồn hoa',s*7,4.5,3,1.6]))];
}

export function* addCityLots(world){
  const lots=world.cityLots=[];
  const bins=new Map();
  const cell=x=>Math.floor(x/32);
  function index(o){
    const k=cell(o.x)+','+cell(o.z);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(o);
  }
  world.objects.forEach(index);
  world.branchRails.forEach(index);
  function clear(p,depth){
    const box=rectangleFootprint(p.x,p.z,p.angle,21,15);

    if(world.places.some(o=>Math.abs(o.x-p.x)<27&&Math.abs(o.z-p.z)<27&&Math.hypot(o.x-p.x,o.z-p.z)<27)||
       world.parks.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<31)||
       lots.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<31))return false;
    const near=[];
    for(let i=cell(p.x)-1;i<=cell(p.x)+1;i++)for(let j=cell(p.z)-1;j<=cell(p.z)+1;j++)
      for(const o of bins.get(i+','+j)??[]){
        if(o.footprint?overlapsFootprint(box,o.footprint):Math.hypot(o.x-p.x,o.z-p.z)<14)return false;
        if(o.footprint&&Math.abs(o.x-p.x)<32&&Math.abs(o.z-p.z)<32)near.push(o.footprint);
      }
    const h=world.heightAt(p.x,p.z);
    for(let x=-10;x<=10;x+=2)for(let z=-7;z<=7;z+=2){
      const pt=parkPoint(p,x,z);
      if(world.pavement(pt,{margin:2.1})||world.inBay?.(pt)||Math.abs(world.terrainAt(pt.x,pt.z)-h)>.08)return false;
    }
    for(const x of [0,-2,2,-4,4,-6,6,-8,8]){
      if((p.type==='market'||p.type==='night')&&Math.abs(x)===4)continue;
      const mid=parkPoint(p,x,(depth+7)/2);
      const entry=rectangleFootprint(mid.x,mid.z,p.angle,1.6,depth-7);
      if(near.some(o=>overlapsFootprint(entry,o))||lots.some(l=>overlapsFootprint(l.area,entry)||overlapsFootprint(l.entry,box)))continue;
      let level=true;
      for(let z=7;z<=depth-1;z++){
        const pt=parkPoint(p,x,z);
        if(world.pavement(pt,{margin:.8})||Math.abs(world.terrainAt(pt.x,pt.z)-h)>.09){level=false;break}
      }
      if(!level)continue;
      p.entry=entry;
      p.area=box;
      p.entrance=x;
      p.depth=depth;
      return true;
    }
    return false;
  }
  for(const [i,sector] of world.sectors.entries()){
    if(sector.route.biome!=='city')continue;
    const key=world.firstSector+i;
    // Keep the original eight-site rotation stable as city sectors stream in and out.
    const start=((key*3)%8+8)%8;
    let count=0;
    const streets=world.sideRoads.filter(o=>o.at>=sector.at&&o.at<sector.at+sector.route.main.length&&
      ['street','connector','lab-street'].includes(o.kind)&&o.length>=30);
    for(const street of streets){
      if(count>=kinds.length)break;
      yield;
      for(let d=16;d<street.length-12;d+=9){
        if(count>=kinds.length)break;
        for(const side of [-10,10,-17,17,-24,24,-28,28]){
          const point=datPoint(street,d,Math.sign(side)*street.width+side);
          if(side>0)point.angle+=Math.PI;
          const type=kinds[(start+count)%kinds.length];
          point.type=type;
          if(!clear(point,Math.abs(side)))continue;
          const [label,icon,color]=citySites[type];
          const lot={...point,streetWidth:street.width,at:street.at,type,id:'city/'+key+'/'+count,label,icon,color,
            stop:{...parkPoint(point,point.entrance,6.7),street:parkPoint(point,point.entrance,point.depth)}};
          lots.push(lot);
          for(const [name,x,z,w,h] of fixtures(type)){
            const pos=parkPoint(lot,x,z);
            world.objects.push({...pos,at:lot.at,angle:lot.angle,name,kind:'city-prop',lotId:lot.id,
              lobby:z===-2&&Object.hasOwn(counters,type)?lobbyWalls(lot):undefined,
              footprint:rectangleFootprint(pos.x,pos.z,lot.angle,w,h)});
          }
          count++;
          break;
        }
      }
    }
  }
}
