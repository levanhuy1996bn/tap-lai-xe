import {driveInfo} from './rail-drive.js';
import {parkingKey} from './city-trips.js';
import {capacity,trainCode} from './rail-tickets.js';

export const railDoor=t=>t.coach+(t.seat>capacity(t.coach)/2?'B':'A');
export const railOrigin=life=>life.railMiddle?1:life.arrival===3?2:0;
export const railCommands=['rail_check','rail_store','rail_request','rail_exit','rail_return','rail_shift','rail_inspect','rail_signal','rail_doors','rail_quit'];
export function passengerState(t,now){
  const elapsed=(now-t.slot)/1000;
  const via=t.from!==1;
  const middle=via&&elapsed>=48&&(elapsed<52||t.request);
  const missed=t.to===1&&!t.request&&elapsed>=52;
  const terminal=elapsed>=104&&!middle;
  const next=middle||via&&elapsed<48?1:t.from<t.to?2:0;
  const remaining=Math.max(0,Math.ceil((next===1?48:104)-elapsed));
  const wait=Math.max(0,Math.ceil((t.depart-now)/1000));
  const clock=Math.min(t.request?48:104,Math.max(t.from===1?52:0,elapsed));
  return {sample:now,next,missed,remaining,wait,canExit:middle||terminal,arriving:!wait&&remaining>0&&remaining<=12,
    time:t.slot/1000+clock-10,view:trainCode(t.slot,t.from,t.to)==='BT01'?0:1};
}
export function railMission(p,action,key,id,car,now=Date.now()){
  const life={...p.driver_life},t=life.rail,ride=life.railRide,duty=life.railDuty;
  const fail=()=>{throw Error('Invalid rail journey')};
  if(!id||p.active||life.airTrip||life.ticket||life.work?.shift||life.mallOps?.shift||life.pilot||life.skiff?.seat)fail();
  let pay=0;
  if(action==='rail_check'){
    if(ride||duty||!t?.paid||t.depart<=now||t.from!==railOrigin(life)||car?.onFoot?.bike||car?.taxiPickup||Math.abs(car?.speed??0)>.05||
      key!==[t.id,railDoor(t),parkingKey(car)].join('|'))fail();
    life.railRide={...t,stored:false};
    life.parking??={pose:parkingKey(car),vehicle:p.vehicle??null,origin:0};
    delete life.metroStop;delete life.rail;
  }else if(action==='rail_return'&&life.railMiddle&&!ride&&!duty){
    delete life.railMiddle;life.arrival=0;life.metroStop=2;
  }else if(ride){
    if(key!==ride.id)fail();
    const state=passengerState(ride,now);
    if(action==='rail_store'&&!ride.stored)life.railRide={...ride,stored:true};
    else if(action==='rail_request'&&ride.from!==1&&!ride.request&&now<ride.slot+52000)life.railRide={...ride,request:true};
    else if(action==='rail_exit'&&state.canExit&&ride.stored){
      delete life.railRide;
      delete life.railMiddle;
      delete life.visit;
      life.arrival=state.next===2?3:0;
      if(state.next===0){life.metroStop=2;life.railHome=now}
      if(state.next===2)life.visit={back:life.parking?.origin??0};
      if(state.next===1)life.railMiddle=true;
    }else fail();
  }else if(action==='rail_shift'&&!duty&&!life.railMiddle&&!life.parking&&life.arrival!==3&&!(t?.depart>now)){
    life.railDuty={id,stage:'inspect',leg:0,score:0};
  }else if(duty){
    if(action==='rail_quit'&&key===duty.id)delete life.railDuty;
    else if(action==='rail_inspect'&&duty.stage==='inspect'&&key==='power:brake:radio')
      life.railDuty={...duty,stage:'signal',ready:now+3000};
    else if(action==='rail_signal'&&duty.stage==='signal'&&now>=duty.ready&&key===duty.id)
      life.railDuty={...duty,stage:'run',start:now};
    else if(action==='rail_doors'&&duty.stage==='run'&&now>=duty.start+30000&&/^R:(0|[1-9][0-9]?|100)$/.test(key)){
      const engine=car?.railEngine;
      if(!engine||engine.failed||engine.leg!==duty.leg||!driveInfo(engine).aligned||driveInfo(engine).score!==Number(key.slice(2)))fail();
      const points=duty.score+Number(key.slice(2));
      if(!duty.leg)life.railDuty={...duty,stage:'signal',ready:now+4000,leg:1,score:points};
      else{
        pay=4000+points*20;
        life.railResult={score:Math.round(points/2),pay,id:duty.id};
        delete life.railDuty;
      }
    }else fail();
  }else fail();
  return {...p,driver_life:life,balance:p.balance+pay,revision:p.revision+1};
}
