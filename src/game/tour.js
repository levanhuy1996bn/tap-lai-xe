import {reconnect} from './itinerary.js';

export const regions=[
 ['Miền Bắc','Hà Nội','Phố cổ · Điểm đón đoàn','Ninh Bình','Đường ven núi · Bến thuyền','Cơm cháy','Tranh phố','Qua những mái ngói phố nghề là bến thuyền giữa các tháp đá vôi.'],
 ['Miền Trung','Huế','Đèo ven biển · Ga Hải Minh (Đà Nẵng)','Quảng Nam','Hội An · Phố đi bộ đêm','Cao lầu','Đèn lồng','Từ đèo nhìn xuống vịnh, đoàn theo đường ven biển đến phố đèn lồng bên sông.'],
 ['Miền Nam','TP.HCM','Metro · Bến xe miền Đông','Cần Thơ','Chợ nổi · Tour miệt vườn','Hủ tiếu','Giỏ đan','Nhìn cây bẹo trên ghe để biết loại trái cây người bán mang đến chợ.'],
 ['Về nhà','Bắc Thành','Cửa ngõ phía Nam','Bắc Thành','Bến trung tâm']
];
export const modes=['Tự lái','Đường sắt','Máy bay','Tàu thủy','Thuê một chiều'];
export const km=[120,680,900,1700];
export const seconds=[[12,18,22,26],[10,15,18,22],[8,9,10,12],[14,22,26,32],[12,18,22,22]];
export function plans(n,b){
 return modes.map((name,m)=>{
  const legs=seconds[m].map((s,i)=>({id:'vn'+i,name:regions[i][0],begin:0,end:s*1000}));
  const plan=reconnect({buffer:0,legs},0,0);
  return {...plan,name,m,cost:[3800,5400,10600,4200,8200][m]+n*900+b*300,hour:[19,16,12,21,17][m],days:n+1};
 });
}
export const drives=t=>t.m===0||t.m===4&&t.i<3;
export const fee=t=>100*(4-t.i);
export const score=t=>Math.max(0,100-t.late*10-(t.guide&&!t.found?20:0));
export function tourAction(p,key,id,now=Date.now()){
 const life=structuredClone(p.driver_life||{}),t=life.tour;
 const bad=()=>{throw Error('Thao tác hành trình không hợp lệ')};
 let delta=0;
 if(!t){
  if(!/^start:[0-4]:[2-5]:[01]:[01]$/.test(key)||p.active||life.trip||life.airTrip||life.railRide||life.river||life.arrival===3||['aboard','resting'].includes(life.ticket?.status))bad();
  const [,m,n,b,guide]=key.split(':').map(Number);
  if(!m&&!p.owned.includes(p.vehicle))bad();
  delta=-plans(n,b)[m].cost;
  life.tour={m,n,b,guide,i:0,step:0,late:0,due:now+seconds[m][0]*1000,car:p.vehicle};
 }else if(key==='abort')delete life.tour;
 else if(key==='change'&&now>t.due+120000&&t.step===2&&t.i<3){
  delta=-fee(t);t.due=now;t.late++;
 }else if(key==='rest'&&t.step===0&&now>=t.due-seconds[t.m][t.i]*500)t.step++;
 else if(key==='visit'&&t.step===1&&now>=t.due){
  t.step++;
  if(t.i<3){
   life.passport??={};
   life.passport[t.i]??={};
   life.passport[t.i].stamp=now;
  }
 }else if(t.step===2&&t.i<3){
  const entry=life.passport[t.i];
  if(['food','gift'].includes(key)&&!entry[key]){
   delta=key==='food'?-120:-200;entry[key]=true;
  }else if(key==='find'&&t.guide&&t.i===1&&!t.found)t.found=true;
  else if(key==='count'&&t.guide&&!t.counted&&(t.i!==1||t.found))t.counted=true;
  else if(key==='talk'&&t.counted&&!t.talk)t.talk=true;
  else if(key==='next'&&now<=t.due+120000&&(!t.guide||t.talk)){
   t.i++;t.step=0;t.counted=false;t.talk=false;t.due=now+seconds[t.m][t.i]*1000;
  }else bad();
 }else if(key==='home'&&t.i===3&&t.step===2){
  delta=t.guide?score(t)*90:0;
  life.lastTour={...t,pay:delta};delete life.tour;
 }else bad();
 if(p.balance+delta<0)throw Error('Insufficient funds');
 return {...p,driver_life:life,balance:p.balance+delta,revision:p.revision+1};
}
