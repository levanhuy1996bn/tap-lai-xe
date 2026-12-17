// Coordinates are on the vdo3 road graph. Migration 053 validates the same stops.
export const municipal={
 refuse:{title:'Xe ép rác · Khu dân cư',item:'Thùng rác sinh hoạt',verb:'Thu gom',reward:280000,xp:110,level:150,start:0,
   sites:[[219.28,-26.03,-.188],[314.71,-9.73,.254]]},
 sweep:{title:'Quét và rửa đường · Khu thương mại',item:'Bồn nước và chổi xoay',verb:'Quét và rửa',reward:320000,xp:120,level:200,start:1,
   sites:[[551.26,1.9,-.11],[734.98,10.97,.021]]},
 lighting:{title:'Bảo trì đèn · Tuyến cảng',item:'Xe nâng giỏ',verb:'Sửa đèn',reward:365000,xp:135,level:250,start:2,
   sites:[[1334.26,-2.15,-.136],[1780.59,26.46,-.046]]}
};
for(const job of Object.values(municipal)){
  job.truck=true;
  job.sites=job.sites.map(([x,z,angle])=>({x,z,angle}));
}
export function workSite(active){
  return active?.status==='picked_up'?municipal[active.kind]?.sites[active.completed??0]:null;
}
export function siteHint(car,site){
  if(car.onFoot)return 'Lên xe để vận hành';
  const d=Math.hypot(car.x-site.x,car.z-site.z);
  if(!(d<=7))return 'Đến điểm · '+Math.ceil(d)+' m';
  if(!(Math.abs(car.speed)<.1))return 'Dừng hẳn xe';
  if(!car.handbrake)return 'Kéo phanh tay';
}
export function finishSite(p,key,car){
  const site=workSite(p.active);
  if(!site||key!==String(p.active.completed)||siteHint(car,site))throw Error('Invalid work site');
  return {...p,active:{...p.active,completed:p.active.completed+1}};
}
