const VIEWS = [
  { id: 'driver', label: 'Ghế lái' },
  { id: 'chase', label: 'Sau xe' },
  { id: 'overhead', label: 'Từ trên' },
  { id: 'side', label: 'Chéo bên' },
  { id: 'front', label: 'Trước xe' },
];

const CABIN_VIEWS = [...VIEWS, { id: 'cabin', label: 'Khoang lái' }];
export const viewsFor = vehicle => vehicle.id === 'xforce' || vehicle.cabinView ? CABIN_VIEWS : VIEWS;

export function nextView(vehicle,current){
  const views=viewsFor(vehicle);
  const index=views.findIndex(v=>v.id===current);
  return views[(index+1)%views.length].id;
}

export const cycleAngles={chase:'Sau xe',driver:'Ghi đông',front:'Trước xe',rear:'Nhìn sau',free:'Tự do'};
export function savedCycleView(vehicle){
  try{
    const id=localStorage.getItem('vdo:cycle-view:'+vehicle.id);
    if(Object.hasOwn(cycleAngles,id))return id;
  }catch{}
  return 'chase';
}
export function changeCycleView(b,id){
  const list=Object.keys(cycleAngles);
  b.view=id??list[(list.indexOf(b.view)+1)%list.length];
  b.look=b.pitch=0;
  if(b.view!=='rear')b.previousView=b.view;
  try{localStorage.setItem('vdo:cycle-view:'+b.vehicle.id,b.view)}catch{}
}
