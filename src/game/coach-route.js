// One signed route sheet per new coach assignment. Index matches the eight
// intercity departure stations. Positions are on the generated vdo3 roads.
export const reliefStops=[
  ['Kho công nghiệp',909.615,-27.721],
  ['Điểm đón Đông',650,0],
  ['Trạm trung chuyển cảng',1500,-26.242],
  ['Kho công nghiệp',909.615,-27.721],
  ['Kho công nghiệp',909.615,-27.721],
  ['Showroom',381.709,-6.796],
  ['Kho công nghiệp',909.615,-27.721],
  ['Showroom',381.709,-6.796]
].map(([name,x,z])=>({name,x,z}));

export function coachDuty(active,offer,run){
  if(active?.kind!=='intercity'||!Number.isInteger(active.routeStep))return null;
  const i=active.routeStep;
  const {groups,seats}=offer.tickets;
  const bags=Math.ceil(seats*.6);
  const count=groups.slice(0,Math.max(0,i-1)).reduce((a,b)=>a+b,0);
  const mid=reliefStops[active.start];
  const target=i<=5?run.pickupBay:i===6?mid:run.drop;
  const label=i<=5?offer.from:i===6?mid.name:offer.to;
  const commands=['Nhận lệnh xuất bến',...groups.map((n,j)=>'Kiểm '+n+' vé · Nhóm '+(j+1)),
    'Xếp '+bags+' kiện vào khoang','Đón khách và xuất bến','Xác nhận dừng trạm','Trả '+bags+' kiện hành lý','Bàn giao cuối tuyến'];
  return {target,label,action:commands[i],i,detail:'Bước '+(i+1)+'/9 · '+count+'/'+seats+' vé · '+
    (i>4&&i<8?bags:0)+' kiện trên xe',key:String(i)};
}

export function coachStep(profile,key,car,goal){
  const a=profile.active,i=a?.routeStep;
  if(a?.kind!=='intercity'||String(i)!==key||![0,1,2,3,4,6,7].includes(i)||
    a.status!==(i<5?'accepted':'picked_up'))throw Error('Invalid route step');
  const stop=i===6?reliefStops[a.start]:goal;
  if(!stop||!car||car.onFoot||!(Math.abs(car.speed)<.1&&Math.hypot(car.x-stop.x,car.z-stop.z)<=10))
    throw Error('Wrong coach stop');
  return {...profile,active:{...a,routeStep:i+1}};
}
