import {personal} from './cloud.js';

// Gameplay values only. The outstanding ledger, not the image cache, determines points.
export const deductions={speed:2,red:4,wrong:4,park:1};
export function licencePoints(due=[]){
  return Math.max(0,12-due.reduce((n,key)=>n+(deductions[key]??0),0));
}

const weights={rice:2200,citrus:1600,tipper:3600,mixer:3000,aircargo:1800,baggage:440,sand:3600,gravel:4000,container:3200,material:2600,waste:1800,farm:160,
  parcel:18,express:12,food:7,tea:4};
const occupants={taxi:70,school:280,airpickup:140,tour:210,vip:70,charter:350,intercity:420,
  bus:1400,airbus:1050,shuttle:840,transfer:350,ambulance:145};
export function freightLoad(active,vehicle){
  if(active?.status!=='picked_up')return null;
  if(['tipper','mixer','rice','citrus'].includes(active.kind)&&active.completed!==1)return null;
  const kg=[active,active.next,active.next?.next].reduce((sum,item)=>sum+(weights[item?.kind]??(vehicle?.special?occupants[item?.kind]??0:0)),0);
  if(!kg)return null;
  return {kg,limit:kg>=3000?50:kg>=1500?60:null};
}

export function captureTrafficFrame(car,canvas){
  const pending=car.pendingFrames;
  if(!pending?.length)return;
  car.pendingFrames=null;
  try{
    const thumb=document.createElement('canvas');
    thumb.width=320;
    thumb.height=Math.max(1,Math.round(320*canvas.height/canvas.width));
    thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);
    const image=thumb.toDataURL('image/jpeg',.65);
    for(const record of pending)record.image=image;
  }catch{/* A blocked canvas must never block a report. */}
}

const storageKey=()=>personal('vdo:ticket-images:1');
export function pictures(){
  try{
    const rows=JSON.parse(sessionStorage.getItem(storageKey()));
    return Array.isArray(rows)?rows:[];
  }catch{return []}
}
const matches=(a,b)=>a?.at===b.at&&a.vehicle===b.vehicle&&a.key===b.key;
export function findPicture(ticket,rows=pictures()){
  return rows.find(row=>matches(row,ticket));
}
export function confirmReport(car,key,road){
  car.reports.shift();
  const record=car.evidence?.[0];
  if(!record||record.key!==key)return;
  car.evidence.shift();
  const ticket=road?.tickets?.[0];
  if(!ticket||ticket.key!==key||ticket.paid)return;
  try{
    const rows=pictures().filter(row=>!matches(row,ticket));
    sessionStorage.setItem(storageKey(),JSON.stringify([{...record,at:ticket.at,vehicle:ticket.vehicle},...rows].slice(0,10)));
  }catch{/* History remains accessible from the profile. */}
}
