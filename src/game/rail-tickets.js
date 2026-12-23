// Shared departure slots use real timestamps so clients can reserve the same
// train even when their local DAT clocks or save points differ.
export const period=160000,cutoff=15000,holdMs=60000;
export const departure=(slot,from)=>slot+(from===1?52000:0);
export const capacity=coach=>coach===1?12:8;
export const trainCode=(slot,from,to)=>((slot/period)%2===0)===(from<to)?'BT01':'HM02';
export const slotList=(now,from)=>{
  const first=Math.ceil((now+cutoff+1-departure(0,from))/period)*period;
  return Array.from({length:5},(_,i)=>first+i*period);
};
export const arrival=t=>t.slot+(t.to===1?48000:104000);
export const liveTicket=(t,now)=>t&&(t.paid?arrival(t):t.until)>now?t:null;
export function parseRail(key,now){
  if(!/^[012]:[012]:[12]:([1-9]|1[0-2]):[0-9]{13}(:[2-4])?$/.test(key))throw Error('Invalid rail ticket');
  const [from,to,coach,seat,slot,count=1]=key.split(':').map(Number);
  const depart=departure(slot,from);
  if(from===to||seat+count-1>capacity(coach)||slot%period||depart<=now+cutoff||depart>now+86400000)throw Error('Invalid rail ticket');
  return {from,to,coach,seat,slot,depart,...(count>1?{count}:{}),fare:count*Math.abs(to-from)*(coach===1?3000:5000)};
}
export function railAction(p,action,key,id,now=Date.now()){
  const life={...p.driver_life},old=liveTicket(life.rail,now);
  let delta=0;
  const fail=()=>{throw Error('Invalid rail ticket')};
  if(!id)fail();
  if(action==='rail_hold'){
    if(old)fail();
    const t=parseRail(key,now);
    life.rail={...t,id,paid:false,until:Math.min(now+holdMs,t.depart-cutoff)};
  }else if(action==='rail_change'){
    if(!old?.paid||now+cutoff>=old.depart)fail();
    const t=parseRail(key,now);
    if(t.count!==old.count||t.from!==old.from||t.to!==old.to||t.slot===old.slot&&t.coach===old.coach&&t.seat===old.seat)fail();
    life.rail={...t,id,paid:true};
    delta=old.fare-t.fare;
  }else{
    if(!old||old.id!==key)fail();
    if(action==='rail_pay'&&!old.paid){
      life.rail={...old,paid:true};
      delete life.rail.until;
      delta=-old.fare;
    }else if(action==='rail_missed'&&old.paid&&now>=old.depart){delete life.rail;
    }else if(action==='rail_cancel'&&now+cutoff<old.depart){
      delta=old.paid?old.fare:0;
      delete life.rail;
    }else fail();
  }
  if(p.balance+delta<0)throw Error('Insufficient funds');
  return {...p,driver_life:life,revision:p.revision+1,balance:p.balance+delta};
}
