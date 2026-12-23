import {airportJobs,flight} from './airport.js';

const cycle=120000;
export const busMs=6500;
export const terminalNear=car=>!!car.onFoot&&Math.hypot(car.onFoot.x-1060,car.onFoot.z+744)<=15;
export function board(coast,now){
  // One shuttle, offset by half a cycle at the coastal field.
  const local=now-(coast?60000:0);
  const elapsed=((local%cycle)+cycle)%cycle;
  const landed=now-elapsed;
  const departure=landed+55000+(elapsed>=55000?cycle:0);
  return {landed,departure,status:flight(elapsed).status,
    origin:coast?'Hải Minh':'Bắc Thành',other:coast?'Bắc Thành':'Hải Minh',
    inbound:coast?'TX247':'TX246',outbound:coast?'TX246':'TX247',
    gate:coast?'H1':'A1',stand:coast?'H2':'B2',belt:coast?'02':'01'};
}
export function groundBoard(now){
  const b=board(false,now);
  return Object.entries(airportJobs).map(([kind,job])=>({
    kind,name:job.title,route:job.sites.map(s=>s.label).join(' → '),
    service:kind==='airbus'?b.outbound:b.inbound,status:kind==='airbus'?
      (b.departure-now<=40000?'Đón tại ga đi':'Chờ lượt ra sân đỗ'):b.status
  }));
}
export const ticketCode=t=>t.number+'-'+Math.floor(t.slot/1000).toString(36).toUpperCase();
export const tags=t=>Array.from({length:t.bags},(_,i)=>ticketCode(t)+'-'+(i+1));
export const missed=(t,now)=>['counter','security','lounge','gate'].includes(t.stage)&&now>=t.slot;
export const busProgress=(t,now)=>Math.max(0,Math.min(1,(now-t.started)/busMs));
export function terminalStep(t,key,coast,now){
  const b=board(coast,now);
  if(key==='reset')return {stage:'board'};
  if(t.stage==='board'&&key==='depart'){
    const slot=b.departure+(b.departure-now<12000?cycle:0);
    return {stage:'counter',number:b.outbound,slot,bags:0};
  }
  if((t.stage==='board'||t.stage==='aircraft')&&key==='arrive'){
    return {stage:'inbound',number:b.inbound,slot:b.landed,bags:t.bags??2,started:now,claimed:[]};
  }
  if(missed(t,now))throw Error('Đã đóng cửa. Quay về bảng chuyến để lấy vé mới.');
  if(t.stage==='counter'&&/^bags:[012]$/.test(key))return {...t,stage:'security',bags:Number(key.at(-1))};
  if(t.stage==='security'&&key===ticketCode(t))return {...t,stage:'lounge'};
  if(t.stage==='lounge'&&key===b.gate&&now>=t.slot-40000)return {...t,stage:'gate'};
  if(t.stage==='gate'&&key==='bus')return {...t,stage:'outbound',started:now};
  if(['inbound','outbound'].includes(t.stage)&&key==='exit'&&busProgress(t,now)===1)
    return {...t,stage:t.stage==='outbound'?'aircraft':t.bags?'belt':'complete'};
  if(t.stage==='belt'&&tags(t).includes(key)&&!t.claimed.includes(key)){
    const claimed=[...t.claimed,key];
    return {...t,claimed,stage:claimed.length===t.bags?'complete':'belt'};
  }
  throw Error('Không khớp thông tin trên vé hoặc thẻ hành lý.');
}
