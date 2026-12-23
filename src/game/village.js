import {calendar} from './climate.js';
import {buyers} from './community-jobs.js';
import {crops} from './agriculture.js';

export const village={id:'dong-nam',icon:'Đ',color:'#307044',x:1630,z:385,label:'Đình Đồng Nam',stop:{x:1627,z:385}};
export const farmMarkers=route=>route.village?[...route.farms,route.village,...(route.mill?[route.mill]:[])]:route.farms??[];
export const products=['Lúa','Cam','Cải đông','Trứng','Sữa','Cá'];
export const seeds=[800,1200,600],durations=[60000,90000,45000];
export const machines=['Máy cày','Máy gặt','Xe kéo'];
export const outlets=[crops.rice.sites[1].label,...buyers];
export const tours=['Ở nhà dân','Thăm vườn','Đò Hồ Sen','Chợ quê'];
export const capacity=[2,4,6,5];
export const seasonal=(seed,season)=>[[0,1],[1,2],[2,3,0]][seed].includes(season);
export const initialVillage=()=>({fields:[],pens:{},lots:[],serial:0,cost:0,income:0});
export const grade=(f,now)=>{
 const elapsed=Math.min(3,Math.max(0,Math.floor((now-f.start)/20000)));
 const moisture=Math.max(0,Math.min(100,f.water+elapsed*(f.rain?14:-12)));
 const pest=elapsed>=1&&!f.treated;
 const kg=12+(f.seasonal?3:0)-(pest?3:0)-(moisture<30||moisture>80?3:0);
 return {moisture,pest,kg};
};
export function payout(lot,order=-1){
 const price=[300,400,350,450,500,550][lot.type]+[0,50,100,150][order+1];
 const own=lot.kg*price*(lot.quality?10:8)/10;
 const neighbors=order<0?0:8*price+5*price*.8;
 return {own,neighbors,total:own+neighbors};
}
export function villageAction(p,key,id,now=Date.now(),season=calendar(now).season){
 const fail=()=>{throw Error('Invalid village action')};
 if(!id||p.active||!/^([a-z]+):(0|[1-9][0-9]{0,8}):([0-9])$/.test(key))fail();
 const [op,x,y]=key.split(':'),i=+x,v=+y;
 const life={...p.driver_life},s=structuredClone(life.village??initialVillage());
 const f=s.fields[i],m=s.machine,l=s.lots.find(t=>t.id===i),pen=s.pens[i];
 const use=(type,field)=>{
  if(m?.type!==type||m.field!==field||!m.fuel)fail();
  m.fuel--;
 };
 const add=(type,kg)=>{
  if(s.lots.length>=8)fail();
  s.lots.push({id:++s.serial,type,kg,stage:0,expires:now+120000});
 };
 let delta=0,freight=0;
 if(op==='land'&&i<=1&&(!s.fields.length||i===1&&!s.rented&&!s.fields[0].start&&!s.fields[0].rows)){
  delta=-i*1500;s.fields=[{rows:0}];s.rented=!!i;
 }else if(op==='divide'&&s.rented&&s.fields.length===1){
  s.fields.push({rows:0});
 }else if(op==='hire'&&!m&&(f||v===2&&i===0)&&v<=2){
  s.machine={field:i,type:v,lane:1,fuel:3,at:now};delta=v===0&&life.bank?.tractor?0:-300;
 }else if(op==='fuel'&&m&&!m.fuel){m.fuel=3;delta=-150}
 else if(op==='release'&&m){
  delta=-100-50*(3-m.fuel);delete s.machine;
 }else if(op==='row'&&f&&v<3&&!(f.rows&(1<<v))){
  if(f.start&&now<f.due)fail();
  use(f.start?1:0,i);m.lane=v;f.rows|=1<<v;
  if(f.start&&f.rows===7){
   const g=grade(f,now);add(f.seed,g.kg);s.harvest=now;s.fields[i]={rows:0};
  }
 }else if(op==='sow'&&f&&!f.start&&f.rows===7&&v<6){
  const seed=v%3;delta=-seeds[seed];
  Object.assign(f,{seed,seasonal:seasonal(seed,season),start:now,due:now+durations[seed],water:50,rain:v>=3,rows:0});
 }else if(op==='care'&&f?.start&&now<f.due&&v<=3){
  if(v===3){if(f.treated)fail();f.treated=true;delta=-100}
  else if(v===2){if(f.rain)fail();f.rain=true}
  else{f.water=Math.max(0,Math.min(100,f.water+(v?-25:25)));delta=-50}
 }else if(op==='open'&&i<=2&&!pen){
  delta=-1000;s.pens[i]={due:now+(i+1)*30000};
 }else if(op==='feed'&&pen&&!pen.fed){delta=-200;pen.fed=true}
 else if(op==='clean'&&pen&&!pen.clean){pen.clean=true}
 else if(op==='gather'&&pen?.fed&&pen.clean&&now>=pen.due){
  add(i+3,4+i);s.pens[i]={due:now+(i+1)*30000};
 }else if(op==='discard'&&l&&now>=l.expires)s.lots.splice(s.lots.indexOf(l),1);
 else if(l&&now<l.expires&&['sort','weigh','pack','cold','order','sell','ship','stock'].includes(op)){
  if(op==='sort'&&!l.stage){l.quality=l.kg>=12||l.type>=3;l.stage=1}
  else if(op==='weigh'&&l.stage===1)l.stage=2;
  else if(op==='pack'&&l.stage===2){l.stage=3;delta=-100}
  else if(l.stage!==3)fail();
  else if(op==='cold'&&!l.cold){l.expires+=240000;l.cold=true;delta=-200}
  else if(op==='order'&&l.order==null&&v<=2){l.order=v;l.ready=now+15000}
  else{
   if(op==='stock'&&l.order==null&&[1,3,5].includes(l.type)){
    const work=life.work={...life.work},slot=(l.type-1)/2;
    work.stock={...work.stock,[slot]:(work.stock?.[slot]??0)+1};
   }else{
    if(op==='ship'&&l.order!=null&&now>=l.ready&&v<=2){
     if(v===1)fail();
     use(2,m?.field);
    }else if(op!=='sell'||l.order!=null)fail();
    const share=payout(l,l.order);freight=v===2&&op==='ship'?300:0;delta=share.own-freight;
    s.receipt={...share,id:i,kg:l.kg,net:delta,at:now};
   }
   s.lots.splice(s.lots.indexOf(l),1);
  }
 }else if(op==='book'&&i<=3&&v>0&&v<=capacity[i]&&!s.visit){
  const due=now+20000;
  if(i===1&&!s.fields.some(t=>t.due&&Math.abs(t.due-due)<=30000)&&!(s.harvest>now-30000))fail();
  s.visit={type:i,count:v,due};
 }else if(op==='join'&&s.visit&&now<s.visit.due&&s.visit.count<capacity[s.visit.type]){
  s.visit.count++;
 }else if(op==='cancel'&&s.visit){delete s.visit}
 else if(op==='host'&&s.visit&&now>=s.visit.due&&v===0){
  delta=s.visit.count*[500,300,250,200][s.visit.type];delete s.visit;
 }else fail();
 if(p.balance+delta<0)throw Error('Insufficient funds');
 s.income+=Math.max(0,delta)+freight;s.cost+=freight-Math.min(0,delta);life.village=s;
 return {...p,driver_life:life,balance:p.balance+delta,revision:p.revision+1};
}
