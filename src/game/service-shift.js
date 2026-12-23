import {supplyAfter} from './agriculture.js';
import {localLot,moveLots,stockAt} from './community-jobs.js';
// The same order numbers and wages are validated by migration 084.
import {trades,tradeOrder,deliveryPlaces} from './trades.js';
export const venues=['Vòm Lá','Nhà trà',...trades.map(t=>t[1])];
export const ranks=['Học việc','Nhân viên','Trưởng ca'];
export const shifts=['Học việc','Ca sáng','Ca chiều'];
export const drinks=[
  ['Cà phê sữa','Cà phê','Sữa đặc','Khuấy đều',25000],
  ['Bạc xỉu','Cà phê','Sữa tươi','Đánh bọt',30000],
  ['Trà đào','Trà đen','Đào','Lắc lạnh',35000],
  ['Trà sen','Trà xanh','Sen','Ủ nóng',40000],
];
export const skillRank=points=>points>=6?2:points>=2?1:0;
export const wage=(venue,mode,owned=false,lot)=> (lot!=null?5000:0)+[15000,40000,65000][mode]+venue*5000+(owned&&venue===7?5000:0);
export const rush=s=>s.venue>=5&&s.venue<=7&&s.done>0;
export const tradePoints=(work,v)=>v>=2?work.skills?.[v]??0:work.points??0;
export function tradeJobs(work,owned,product=0,buyer=0){
  return trades.flatMap(([title,place,industry],i)=>shifts.map((shift,m)=>{
    const v=i+2,points=tradePoints(work,v);
    const lot=localLot(work,v);
    const selling=v===19;
    return {id:'start:'+v+':'+m+(selling?':'+product+':'+buyer:''),venue:v,amount:m+1,lot,
      shortage:selling&&stockAt(work,product)<m+1,title,place,industry,shift,points,skill:ranks[m],vehicle:'Không cần xe',
      pay:wage(v,m,owned,lot),locked:skillRank(points)<m};
  }));
}
export function serviceJobs(points){
  return venues.slice(0,2).flatMap((place,v)=>shifts.map((shift,m)=>({
    id:'start:'+v+':'+m,title:'Pha chế và phục vụ',industry:'Ăn uống',place,shift,
    skill:ranks[m],vehicle:'Không cần xe',pay:wage(v,m),locked:skillRank(points)<m
  })));
}
export function orderFor(s){
  if(s.venue>=2)return tradeOrder(s);
  const cafe=s.venue===0;
  const i=s.venue*2+(s.seed+s.done)%2;
  const [name,base,extra,method,price]=drinks[i];
  const table=(s.seed+s.done)%4+1;
  const options=[
    ['Nhận đơn'],cafe?['Cà phê','Trà đen']:['Trà xanh','Trà đen'],
    cafe?['Sữa tươi','Sữa đặc']:['Đào','Sen'],
    cafe?['Đánh bọt','Khuấy đều']:['Ủ nóng','Lắc lạnh'],
    [1,2,3,4].map(n=>'Bàn '+n),
    [10000,15000,20000,25000].map(n=>n.toLocaleString('vi-VN')+' ₫')
  ];
  const correct=[0,options[1].indexOf(base),options[2].indexOf(extra),options[3].indexOf(method),
    table-1,options[5].indexOf((50000-price).toLocaleString('vi-VN')+' ₫')];
  return {name,base,extra,method,price,table,options:options[s.step],answer:correct[s.step]};
}
export function serviceAction(p,key,now=Date.now()){
  const life={...p.driver_life},work={...life.work};
  const s=work.shift;
  const points=tradePoints(work,s?.venue);
  const invalid=()=>{throw Error('Invalid service shift')};
  let pay=0;
  if(!s){
    if(p.active||life.ticket||life.arrival===3||!/^start:(?:(?:[0-9]|1[0-8]|2[0-3]):[012]|19:[012]:[0-2]:[01])$/.test(key))invalid();
    const [,venue,mode,product,buyer]=key.split(':').map(Number);
    if(mode>skillRank(tradePoints(work,venue)))invalid();
    work.shift={venue,mode,seed:(work.count??0)%4,step:0,done:0,errors:0,started:now};
    if(venue===19){
      if(stockAt(work,product)<mode+1)invalid();
      Object.assign(work.shift,{product,buyer});
    }
    const lot=localLot(work,venue);
    if(lot!=null)work.shift.lot=lot;
    if(venue===7&&p.business?.cafe)work.shift.owned=true;
  }else if(key==='leave'){
    delete work.shift;
    work.leave=now;
  }else if(key==='finish'&&s.step===6){
    const stars=Math.max(1,5-s.errors);
    pay=wage(s.venue,s.mode,s.owned,s.lot);
    moveLots(work,s);
    const earned=points+(stars>=4?2:1);
    if(s.venue>=2)work.skills={...work.skills,[s.venue]:earned};
    else work.points=earned;
    work.count=(work.count??0)+1;
    work.earnings={...work.earnings,[s.venue]:(work.earnings?.[s.venue]??0)+pay};
    work.review={venue:s.venue,mode:s.mode,stars,pay,started:s.started,ended:now,promoted:skillRank(earned)>skillRank(points)};
    delete work.shift;
  }else{
    if(s.step===6||!/^pick:[0-2]:[0-5]:[0-3]$/.test(key))invalid();
    const [,done,step,index]=key.split(':').map(Number);
    const order=orderFor(s);
    if(done!==s.done||step!==s.step||!order.options[index])invalid();
    const next=work.shift={...s};
    if(index!==order.answer)next.errors++;
    else if(step===5){
      if(rush(s)&&now>s.deadline)next.errors++;
      if(s.venue===7){
        const b=(s.seed+done)%2;
        const parcel={to:deliveryPlaces[b],qty:b+1,placed:now,due:now+30000};
        work.deliveries=[parcel,...(work.deliveries??[])].slice(0,5);
      }
      if(done<s.mode){
        next.done++;
        next.step=0;
        if(rush(next))next.deadline=now+60000;
      }else next.step++;
    }else next.step++;
  }
  life.work=work;
  let supply=p.supply;
  if(key==='finish'&&s.venue===16){
    for(let i=0;i<=s.mode;i++)supply=supplyAfter(supply??0,'citrus');
  }
  return {...p,...(supply!=null?{supply}:{}),driver_life:life,revision:p.revision+1,balance:p.balance+pay};
}
