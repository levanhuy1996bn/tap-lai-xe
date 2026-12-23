import {freightCode} from './sea-freight.js';

export const mill={id:'mill79',label:'Khu công nghiệp Đồng Nam',icon:'NM',color:'#8b5328',x:1643,z:540,stop:{x:1630,z:540}};
export const modes=['Xe tải','Tàu hàng','Tàu biển'];
export const fees=[450,300,600];
export const stations=['Dây chuyền','Kệ A','Kệ B','Cửa xuất'];
export const shifts=['Ca sáng','Ca chiều'];
export const steps=['Thu mua','Vận hành','Kiểm phẩm','Kho','Điều phối','Đang giao','Đã ký'];
export const initialMill=()=>({history:[],profit:0,shelf:0});
export function recipe(size,staff){
 const units=size/6;
 return {kg:5*units,waste:units,bags:10*units,power:2*units,seconds:12*units,
  packaging:250*units,electricity:100*units,processing:350*units,wage:staff*500,revenue:units*5600,estimated:units*2750+staff*500+450};
}
export const serial=b=>freightCode(b.id);
export function manifest(b){
 // Every 3 kg input slice becomes five sealed 500 g bags.
 return b.sources.flatMap(a=>Array.from({length:a.kg/3},()=>a.code));
}
export function clocked(b,now){
 if(b.run==null)return b.elapsed;
 return Math.min(b.fast&&!b.serviced?b.duration/2:b.duration,b.elapsed+Math.max(0,now-b.run));
}
export function factoryAction(p,key,id,now=Date.now()){
 const bad=()=>{throw Error('Invalid factory action')};
 if(!id||typeof key!=='string'||p.active||p.driver_life?.seaFreight)bad();
 const [op,x,y]=key.split(':'),i=+x,v=+y;
 const life={...p.driver_life},s=structuredClone(life.factory??initialMill()),b=s.batch;
 // A signed sale belongs to the batch, even after a new shift starts.
 if(op==='refund'){
  const sale=[b,...s.history].find(a=>a&&key==='refund:'+a.id);
  if(!sale||sale.step!==6||sale.refund)bad();
  const {revenue,kg}=recipe(sale.size,sale.staff);
  const charge=sale.staff===2?0:revenue;
  if(p.balance<charge)throw Error('Insufficient funds');
  if(!sale.quarantined){
   if(sale.mode!==2){
    if(s.shelf<kg)bad();
    s.shelf-=kg;
   }
   s.held=(s.held||0)+kg;
  }
  sale.quarantined=true;
  sale.refund={id,at:now,amount:revenue};
  sale.profit-=revenue;
  s.profit-=charge;
  s.refunds=(s.refunds||0)+revenue;
  life.factory=s;
  return {...p,balance:p.balance-charge,driver_life:life,revision:p.revision+1};
 }
 if(!/^([a-z]+):(0|[1-9][0-9]{0,8}):([0-9]{1,2})$/.test(key))bad();
 let delta=0;
 if(op==='start'&&!b&&i<3&&v<2){
  s.batch={id,staff:i,shift:v,step:0,cost:0,received:0,sources:[],created:now};
 }else if(!b)bad();
 else if(op==='order'&&b.step===0&&!b.size&&[6,12].includes(i)&&i<=6*(b.staff===1?2:1)){
  b.size=i;delta=-500*b.staff;
 }else if(op==='buy'&&b.step===0&&b.size&&!b.load&&[3,6].includes(v)&&b.received+v<=b.size){
  const l=life.village?.lots.find(a=>a.id===i);
  if(i>0&&i!==999999999&&(b.staff===2||!l||l.type!==0||l.stage!==3||l.order!=null||l.expires<=now||l.kg<v))bad();
  b.load={lot:i,kg:v};
 }else if(op==='reject'&&b.load){b.returns=(b.returns||0)+1;delete b.load}
 else if(op==='weigh'&&b.load&&i===b.load.kg){
  const n=b.load.lot,local=n!==0&&n!==999999999;
  if(n===999999999)bad();
  if(local){
   const farm=life.village=structuredClone(life.village),l=farm?.lots.find(a=>a.id===n);
   if(!l||l.type!==0||l.stage!==3||l.order!=null||l.expires<=now||l.kg<i||!l.quality)bad();
   l.kg-=i;if(!l.kg)farm.lots.splice(farm.lots.indexOf(l),1);
   farm.income+=i*400;
  }else delta=-400*i;
  b.cost+=local?400*i:0;
  b.sources.push({code:local?'DN-'+n:'HTX-'+serial(b)+'-'+(b.sources.length+1),kg:i});
  delete b.load;b.received+=i;if(b.received===b.size)b.step=1;
 }else if(op==='load'&&b.step===1&&!b.duration&&i<2){
  delta=-recipe(b.size,b.staff).processing;b.fast=!!i;b.duration=b.size*(i?1200:2000);b.elapsed=0;
 }else if(op==='service'&&b.step===1&&b.run==null&&!b.serviced&&!b.fault){
  b.serviced=true;delta=-200;
 }else if(op==='run'&&b.step===1&&b.duration&&b.run==null&&!b.fault){b.run=now}
 else if(op==='handover'&&b.step===1&&b.duration&&b.run!=null&&!(b.fast&&!b.serviced&&clocked(b,now)>=b.duration/2)){
  b.elapsed=clocked(b,now);delete b.run;b.shift=1-b.shift;b.handover=(b.handover||0)+1;
 }else if(op==='stop'&&b.step===1&&b.run!=null&&b.fast&&!b.serviced&&clocked(b,now)>=b.duration/2){
  b.elapsed=b.duration/2;delete b.run;b.fault=true;b.damaged=true;
 }else if(op==='schedule'&&b.fault&&!b.repair){b.repair=now+5000}
 else if(op==='fix'&&b.fault&&b.repair<=now){
  b.serviced=true;delete b.fault;delete b.repair;delta=-400;
 }else if(op==='finish'&&b.step===1&&b.run!=null&&clocked(b,now)>=b.duration&&(!b.fast||b.serviced)){
  b.step=2;b.elapsed=b.duration;delete b.run;
 }else if(op==='sample'&&b.step===2&&!b.sample){
  b.sample=b.damaged?'hold':'pass';
 }else if(op==='rework'&&b.sample==='hold'&&b.step===2){
  delete b.damaged;delete b.sample;delta=-200;
 }else if(op==='approve'&&b.step===2&&b.sample==='pass'){
  Object.assign(b,{step:3,slots:manifest(b).map(()=>0),fork:0,hand:-1});
 }else if(op==='recall'&&b.step===3&&b.hand===-1){
  b.step=2;b.sample='hold';b.recalled=true;delete b.scanned;delete b.slots;
 }else if(op==='drive'&&b.step===3&&i<=3&&Math.abs(i-b.fork)===1)b.fork=i;
 else if(op==='lift'&&b.step===3&&b.hand===-1&&b.slots[i]===b.fork&&b.fork!==3){
  b.hand=i;b.slots[i]=-1;
 }else if(op==='scan'&&b.step===3&&b.hand>=0&&i===b.fork&&i>=1&&i<=3){
  if(i===3&&!b.scanned?.includes(b.hand))bad();
  b.scanned??=[];if(!b.scanned.includes(b.hand))b.scanned.push(b.hand);
  b.slots[b.hand]=i;b.hand=-1;
 }else if(op==='seal'&&b.step===3&&b.hand===-1&&b.slots.every(a=>a===3)){
  b.step=4;b.route=[];
 }else if(op==='book'&&b.step===4&&!b.slot&&i<3&&v<4&&(!b.route.length?i===0:true)){
  b.mode=i;b.slot=now+(v%2)*15000;b.unload=v>=2?15000:0;
 }else if(op==='change'&&b.step===4&&now<b.slot){delete b.slot}
 else if(op==='depart'&&b.step===4&&now>=b.slot){
  if(b.route.length>=2)bad();
  const late=now>b.slot+20000?300:0;
  b.penalty=(b.penalty||0)+late;b.transport=(b.transport||0)+fees[b.mode];
  delta=-fees[b.mode]-late;
  b.route.push(b.mode);b.step=5;b.arrive=now+[6000,9000,12000][b.mode]+b.unload;delete b.slot;
  if(b.mode===2)life.freightQueue=[...(life.freightQueue??[]),b.id];
 }else if(op==='transfer'&&b.step===5&&b.route.length===1&&now>=b.arrive){
  b.step=4;
 }else if(op==='sign'&&b.step===5&&now>=b.arrive&&(b.mode!==2||b.signedSea||life.freightReceipt?.id===b.id)){
  b.step=6;b.signed=now;
  const late=now>b.arrive+(b.mode===2?300000:30000)?300:0;
  b.penalty+=late;b.cost+=late;
  const quote=recipe(b.size,b.staff);
  b.profit=quote.revenue-b.cost;
  if(b.staff===2){delta=quote.wage;s.wages=(s.wages||0)+delta}
  else{delta=quote.revenue-late;s.profit+=b.profit}
  if(b.mode!==2)s.shelf+=quote.kg;
 }else if(op==='quarantine'&&b.step===6&&b.mode!==2&&!b.quarantined){
  // Old clients only requested a stock movement, without confirming a debit.
  b.quarantined=true;s.shelf-=b.size*5/6;s.held=(s.held||0)+b.size*5/6;
 }else if(op==='archive'&&b.step===6){
  s.history=[b,...s.history].slice(0,12);delete s.batch;
 }else bad();
 if(delta<0){b.cost-=delta;if(b.staff===2)delta=0}
 if(p.balance+delta<0)throw Error('Insufficient funds');
 life.factory=s;
 return {...p,balance:p.balance+delta,driver_life:life,revision:p.revision+1};
}
