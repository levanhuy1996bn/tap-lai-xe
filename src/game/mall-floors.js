export const levels=[
  {code:'B1',name:'Hầm xe',left:'Gửi xe',right:'Cửa nhập hàng'},
  {code:'G',name:'Tầng trệt',left:'Sảnh chính',right:'Quầy dịch vụ'},
  {code:'L1',name:'Tầng 1',left:'Sân nghỉ',right:'Kho nhận hàng'}
];
export const shafts=[
  {id:'lift',name:'Thang máy',x:-5},
  {id:'escalator',name:'Thang cuốn',x:0},
  {id:'stairs',name:'Cầu thang',x:5}
];
export const slots=['A1','A2','A3'];
export const initialFloor=()=>({floor:1,x:0,slot:null,parcel:'waiting',rest:false});
export function nearbyVehicle(car,site){
  if(!site||!car?.onFoot||car.onFoot.bike)return null;
  const vehicle=car.parkedCycle??(car.careerCycle?null:car);
  if(!vehicle||Math.abs(vehicle.speed??0)>.1||!(Math.hypot(vehicle.x-site.x,vehicle.z-site.z)<=22))return null;
  return car.parkedCycle?'Xe đạp':'Ô tô';
}
export function canTravel(s,id,to){
  if(!levels[to]||!Number.isInteger(to)||s.floor===to)return false;
  if(id==='lift')return true;
  if(s.parcel==='carrying'||Math.abs(s.floor-to)!==1)return false;
  return id==='stairs'||(id==='escalator'&&Math.min(s.floor,to)===1);
}
export function floorAction(s,action,vehicle){
  const {id,to}=action;
  const shaft=shafts.find(a=>a.id===id);
  if(shaft&&canTravel(s,id,to))return {...s,floor:to,x:shaft.x,rest:false};
  if(s.floor===0){
    if(id==='park'&&vehicle&&!s.slot&&slots.includes(to))return {...s,slot:to,x:-5};
    if(id==='collect'&&s.slot)return {...s,slot:null,x:-5};
    if(id==='load'&&s.parcel==='waiting')return {...s,parcel:'carrying',x:5};
  }
  if(s.floor===2){
    if(id==='deliver'&&s.parcel==='carrying')return {...s,parcel:'done',x:5};
    if(id==='rest'&&s.parcel!=='carrying')return {...s,rest:!s.rest,x:-5};
  }
  return s;
}
