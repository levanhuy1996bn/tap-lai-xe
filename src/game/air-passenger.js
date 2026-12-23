import {airportWait,delayMs,lateBagMs} from './air-weather.js';
import {nearStop,parkingKey} from './city-trips.js';
import {busMs} from './terminal.js';

export const airFare=16000;
export const durations={taxi:8000,outbound:busMs,flight:48000,inbound:busMs,transfer:8000};
export const seats=['1A','1B','1C','1D','2A','2B','2C','2D'];
export const passCode=t=>t.number+'-'+t.id.slice(0,6).toUpperCase();
export const airTags=t=>Array.from({length:t.bags},(_,i)=>passCode(t)+'-'+(i+1));
export const airProgress=(t,now)=>Math.max(0,Math.min(1,(now-t.started)/durations[t.stage]));
export const cancellable=['taxi','seat','counter','security','lounge','gate'];
export function passengerAction(p,key,id,car,now=Date.now()){
  const life={...p.driver_life},t=life.airTrip;
  const fail=()=>{throw Error('Invalid flight passage')};
  if(p.active||!id||life.ticket||life.work?.shift||life.mallOps?.shift||life.pilot||life.bayTrip||life.captain||life.seaFreight||life.deck||life.river||life.skiff?.seat)fail();
  let delta=0;
  if(!t){
    const back=life.arrival===3,from=nearStop(car?.onFoot,back);
    if(from<0||car.onFoot.bike||car.taxiPickup||Math.abs(car.speed??0)>.05||key!=='taxi:'+parkingKey(car))fail();
    if(back&&(!life.parking||!life.visit||life.visit.locker))fail();
    delta=back?0:-airFare;
    if(p.balance+delta<0)fail();
    life.airTrip={id,from,back,number:back?'TX246':'TX247',stage:'taxi',started:now,bags:0,claimed:[],parked:!life.parking};
    life.parking??={pose:parkingKey(car),origin:from,vehicle:p.vehicle??null};
  }else{
    const next=life.airTrip={...t,started:now};
    if(t.stage==='seat'&&key==='rain'&&!t.rain)next.rain=true;
    else if(key==='cancel'&&cancellable.includes(t.stage)){
      if(t.parked)delete life.parking;
      delta=t.back?0:airFare;
      delete life.airTrip;
    }else if(key==='skip'&&t.stage==='flight')next.stage='inbound';
    else if(durations[t.stage]&&key==='exit'&&airProgress(t,now)===1){
      if(t.stage==='transfer'){
        if(t.back){
          life.arrival=life.visit.back;
          delete life.visit;
        }else{
          life.arrival=3;
          life.visit={back:t.from,hotelDrop:true};
        }
        life.airReceipt={number:t.number,seat:t.seat,bags:t.bags,id:t.id};
        delete life.airTrip;
      }else next.stage={taxi:'seat',outbound:'cabin',flight:'inbound',inbound:t.bags?'belt':'complete'}[t.stage];
    }else if(t.stage==='seat'&&seats.includes(key)){
      next.seat=key;next.stage='counter';
    }else if(t.stage==='counter'&&/^bags:[012]$/.test(key)){
      next.bags=Number(key.at(-1));next.stage='security';
    }else if(t.stage==='security'&&key===passCode(t))next.stage='lounge';
    else if(t.stage==='lounge'&&!airportWait(t,now)&&key===(t.back?'H1':'A1'))next.stage='gate';
    else if(t.stage==='gate'&&key==='bus')next.stage='outbound';
    else if(t.stage==='cabin'&&key==='fly')next.stage='flight';
    else if(t.stage==='belt'&&airTags(t).includes(key)&&!t.claimed.includes(key)){
      if(key===airTags(t).at(-1)&&airportWait(t,now))fail();
      next.claimed=[...t.claimed,key];
      if(next.claimed.length===t.bags)next.stage='complete';
    }else if(t.stage==='complete'&&key==='ride')next.stage='transfer';
    else fail();
    if(t.rain&&next.stage!==t.stage){
      delete next.waitUntil;
      if(next.stage==='lounge'||next.stage==='belt')next.waitUntil=now+(next.stage==='belt'?lateBagMs:delayMs);
    }
  }
  return {...p,driver_life:life,balance:p.balance+delta,revision:p.revision+1};
}
