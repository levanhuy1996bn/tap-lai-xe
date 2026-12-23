import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction,careerRun,offer} from '../src/game/career.js';
import {coachDuty} from '../src/game/coach-route.js';
import {tripAction,stops} from '../src/game/city-trips.js';

test('route sheets enforce the intermediate stop and pay once after reload',()=>{
  let run;
  for(let station=0;station<8;station++){
    const p={...initialProfile(),owned:['dat-city-bike','coach'],vehicle:'coach',xp:3200,station};
    let q=guestAction(p,'accept','intercity','c');
    for(let i=0;i<=8;i++){
      q=JSON.parse(JSON.stringify(q));
      run=careerRun(q,run);
      const duty=coachDuty(q.active,offer(q,'intercity'),run);
      assert.equal(duty.i,i);
      const goal=i<=5?run.pickup:run.drop;
      const car={...duty.target,speed:0};
      if(i===6)assert.throws(()=>guestAction(q,'coach_step','6','c',{...goal,speed:0},goal));
      if(i<8)assert.throws(()=>guestAction(q,i<5?'pickup':'deliver',null,'c',car,goal));
      q=guestAction(q,i===5?'pickup':i===8?'deliver':'coach_step',String(i),'c',car,goal);
    }
    assert.equal(q.active,null);
    assert.ok(q.balance>p.balance);
    assert.throws(()=>guestAction(q,'deliver',null,'c'));
  }
});

test('local tickets allow one exit at the right time and keep parking',()=>{
  for(const [service,half] of [['bus',12000],['van',8000]]){
    const car={onFoot:stops[0],careerCycle:true};
    const p=tripAction(initialProfile(),'trip_book',service+':0:2:1:0','t',car);
    const q=tripAction(p,'trip_board','none','b',car,0);
    const exit=(profile,t)=>tripAction(profile,'trip_mid','t','m',car,t);
    assert.throws(()=>exit(q,half-2501));
    assert.throws(()=>exit(q,half+2500));
    const end=exit(q,half);
    assert.equal(end.driver_life.arrival,1);
    assert.equal(end.driver_life.parking.origin,0);
    assert.throws(()=>exit(end,half));
  }
});
