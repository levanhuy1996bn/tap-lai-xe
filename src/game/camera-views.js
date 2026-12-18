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
