import {rectangleFootprint} from '../driving.js';

// Surveyed flat frontage on the street serving the starter rental in vdo3.
export const center={x:420.21448840644587,z:-124.30330050013754};
export const northPoint=(dx,dz)=>({x:center.x+dx,z:center.z+dz});
export const northTaxi={name:'Bắc Thành Center',...northPoint(0,16.25)};
export const bays=[-8,-5,5,8].map(dx=>northPoint(dx,11.6));
export const booths=[
  ['market','Siêu thị',-5.8],['checkout','Quầy thu ngân',0],['drinks','Quán nước',5.8]
];
export function parkedBay(car){
  const p=car.parkedCycle??(car.careerCycle?null:car);
  return !p||Math.abs(p.speed??0)>.1?-1:bays.findIndex(b=>Math.abs(b.x-p.x)<1.5&&Math.abs(b.z-p.z)<2.85);
}
export function installNorthCenter(world){
  const onStreet=p=>Math.abs(p.z-(center.z+20.25))<.01;
  const street=world.sideRoads.find(r=>r.points?.some(p=>onStreet(p)&&p.x<=center.x)
    &&r.points.some(p=>onStreet(p)&&p.x>=center.x));
  if(!street)return;
  const lot={...center,id:'city/bac-thanh',north:true,angle:0,at:street.at,type:'mall',label:northTaxi.name,
    icon:'B',color:'#096357',depth:17,entrance:0,stop:{...northPoint(0,4),street:northPoint(0,17)},
    area:rectangleFootprint(center.x,center.z+4.5,0,22,22),
    entry:rectangleFootprint(center.x,center.z+12,0,2,10)};
  // Replace only the non-interactive scenery house on this parcel.
  const building=world.objects.findIndex(o=>o.kind==='building'&&Math.abs(o.x-425)<2&&Math.abs(o.z+114)<2);
  if(building>=0)world.objects.splice(building,1);
  world.branchRails=world.branchRails.filter(o=>!(Math.abs(o.x-center.x)<11&&Math.abs(o.z+107.6)<.7));  world.cityLots.push(lot);
  const fixtures=[['Tường sau',0,-5.6,19,.4],...[-1,1].map(s=>['Vách kính',s*9.3,-.4,.4,10.4]),
    ...booths.map(([,name,x])=>[name,x,-1,4.6,1.2])];
  for(const [name,x,z,w,d] of fixtures){
    const p=northPoint(x,z);
    world.objects.push({...p,name,at:lot.at,kind:'city-prop',lotId:lot.id,angle:0,
      footprint:rectangleFootprint(p.x,p.z,0,w,d)});
  }
}
