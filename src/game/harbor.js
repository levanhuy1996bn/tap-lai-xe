import {rectangleFootprint,overlapsFootprint} from '../driving.js';

// Local metres. The waterfront runs east along +x, open sea is +z.
export const harborZones=[
  ['Bến khách','Nhà ga đi Đảo Ngọc Trai · Vịnh Ngọc. Chọn ghế hoặc cabin tại quầy.'],
  ['Bến du thuyền','Cầu nổi và chỗ neo tàu nhỏ nằm phía tây luồng tàu hàng.'],
  ['Cảng hàng hóa','Cầu bờ và cần trục đón tàu hàng. Chọn thử luồng để quan sát tàu vào cảng.'],
  ['Kho bãi','Kho trung chuyển, bãi container và đường xe tải phía sau nhà kho.'],
  ['Bến cá','Thuyền đánh cá neo sát nhà phân loại và quầy hải sản.'],
  ['Khu bảo dưỡng','Triền đà, giá đỡ thân tàu và xưởng sửa chữa.']
].map(([name,detail],i)=>({name,detail,x:i*50,code:'HM0'+(i+1)}));

export const ship={length:72,beam:14,draft:6,depth:9,turnRadius:44};
export const quays=[
  {x:125,z:-15,w:360,d:50,kind:'land'},
  {x:0,z:28,w:10,d:36,kind:'pier'},
  {x:50,z:25,w:20,d:30,kind:'marina'},
  {x:200,z:26,w:24,d:32,kind:'fish'},
  {x:250,z:24,w:16,d:28,kind:'dock'},
  {x:6,z:156,w:124,d:8,kind:'wall'},
  {x:218,z:156,w:172,d:8,kind:'wall'}
];
const ease=t=>t*t*(3-2*t);
export function shipPose(t){
  const phase=Math.min(3,Math.max(0,t*3));
  const x=100;
  const z=phase<1?230-135*ease(phase):phase<2?95:95-75*ease(phase-2);
  const angle=phase<1?-Math.PI/2:phase<2?(ease(phase-1)-1)*Math.PI/2:0;
  return {x,z,angle};
}
export function channelClearance(p,vessel=ship){
  const hull=rectangleFootprint(p.x,p.z,p.angle,vessel.length+4,vessel.beam+4);
  if(vessel.draft+1>ship.depth)return 'Không đủ độ sâu';
  if(Math.hypot(vessel.length+4,vessel.beam+4)/2>ship.turnRadius)return 'Không đủ chỗ quay';
  if(quays.some(q=>overlapsFootprint(hull,rectangleFootprint(q.x,q.z,0,q.w,q.d))))return 'Vướng cầu bến hoặc đê chắn sóng';
  return null;
}
export function walkHarbor(person,dir,dt){
  const step=Math.sign(dir)*Math.min(Math.abs(dir),Math.min(dt,.1)*9);
  const x=Math.min(254,Math.max(-4,person.x+step));
  person.moving=x!==person.x;
  if(person.moving)person.yaw=Math.sign(step)*Math.PI/2;
  person.distance+=Math.abs(x-person.x);
  person.x=x;
}

// Leave space for the bottom panel on portrait and the right panel on short screens.
export function harborOverview(camera,height){
  if(camera.aspect<.95){
    camera.position.set(296,490,57);
    camera.lookAt(228,0,57);
  }else{
    const compact=height<=520;
    const x=compact?228:125;
    const altitude=Math.max(178,(compact?480:310)/camera.aspect);
    camera.position.set(x,altitude,126);
    camera.lookAt(x,0,44);
  }
}
