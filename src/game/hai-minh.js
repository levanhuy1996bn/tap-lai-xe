// Local coordinates, separate from the mainland. The public promenade runs
// parallel to the frontage, with a clear route between every entrance.
export const coastStop=3;
export const coastSites=[
  {id:'terminal',name:'Bến xe',x:0,z:0},
  {id:'room',name:'Khách sạn Hải Đăng',x:-16,z:0,price:4000},
  {id:'gift',name:'Bến Ngọc Mall',x:16,z:0,price:2000},
  {id:'beach',name:'Phố biển',x:0,z:10},
  {id:'airport',name:'Sân bay Hải Minh',x:-37,z:0},
  {id:'port',name:'Cảng Hải Minh',x:37,z:0}
];
export const atCoastSite=p=>coastSites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<=3);
export function walkCoast(p,dx,dz,dt){
  const step=6*Math.min(dt,.1)/Math.max(1,Math.hypot(dx,dz));
  p.x=Math.max(-40,Math.min(40,p.x+dx*step));
  p.z=Math.max(-1,Math.min(11,p.z+dz*step));
  if(dx||dz)p.yaw=Math.atan2(dx,dz);
}
export const benNgoc=[
  {id:'gift',name:'bánh dừa',price:2000},
  {id:'salt',name:'muối tôm Hải Minh',price:1500},
  {id:'shell',name:'móc khóa vỏ sò',price:1000},
  {id:'card',name:'bưu thiếp vịnh',price:500},
  {id:'soup',name:'bún cá',price:1500},
  {id:'lime',name:'nước chanh',price:500}
];
export function coastalOrder(life,key,person){
  const site=person&&atCoastSite(person);
  const visit=life.visit;
  const invalid=()=>{throw Error('Invalid coastal order')};
  if(life.arrival!==coastStop||!visit||!site||['aboard','resting'].includes(life.ticket?.status))invalid();
  if(site.id==='gift'&&(key==='store'||key==='claim')){
    if(!!visit.locker===(key==='store'))invalid();
    life.visit={...visit,locker:key==='store'};
    return 0;
  }
  const item=site.id==='gift'?benNgoc.find(i=>i.id===key):site.id==='room'&&key==='room'?site:null;
  if(!item||visit[key])invalid();
  if(key==='card'||key==='shell'){
    const gifts=life.benNgoc??{};
    life.benNgoc={...gifts,[key]:(gifts[key]??0)+1};
  }
  life.visit={...visit,[key]:true};
  return -item.price;
}
