import {test} from 'node:test';
import assert from 'node:assert/strict';
import {railAction,arrival,departure,slotList,liveTicket,parseRail,trainCode} from '../src/game/rail-tickets.js';
import {dispatch} from '../src/game/intercity-rail.js';
import {cityAction} from '../src/game/city-actions.js';
const p={balance:20000,revision:0},slot=1760000000000,now=slot-90000;
const hold=railAction(p,'rail_hold','0:2:2:7:'+slot,'a',now);
test('one hold, expiry, exact cutoff, insufficient balance and refund once',()=>{
  assert.equal(hold.balance,p.balance);
  assert.equal(liveTicket(hold.driver_life.rail,now+60000),null);
  assert.throws(()=>railAction(hold,'rail_pay','a','b',now+60000));
  assert.throws(()=>railAction(hold,'rail_hold','1:2:1:1:'+slot,'b',now));
  assert.throws(()=>railAction({...hold,balance:9999},'rail_pay','a','b',now));
  const paid=railAction(hold,'rail_pay','a','b',now);
  assert.equal(paid.balance,10000);
  assert.throws(()=>railAction(paid,'rail_pay','a','c',now));
  assert.throws(()=>railAction(paid,'rail_change','0:1:1:4:'+slot,'c',now));
  const next=railAction(paid,'rail_change','0:2:1:4:'+slot,'c',now);
  assert.equal(next.balance,14000);
  assert.throws(()=>railAction(next,'rail_cancel','c','d',slot-15000));
  const refunded=railAction(next,'rail_cancel','c','d',slot-15001);
  assert.equal(refunded.balance,p.balance);
  assert.throws(()=>railAction(refunded,'rail_cancel','c','e',slot-15001));
});
test('all six station pairs, consist and timetable match corridor motion',()=>{
  for(let from=0;from<3;from++)for(let to=0;to<3;to++)if(from!==to){
    for(const s of slotList(now,from)){
      const t=parseRail([from,to,1,12,s].join(':'),now);
      const train=dispatch(departure(s,from)/1000-10).trains.find(x=>x.id===trainCode(s,from,to));
      assert.equal(train.dir,Math.sign(to-from));
      assert.equal(train.s,[-83.5,280,643.5][from]);
      assert.equal(arrival(t),s+(to===1?48000:104000));
    }
  }
  for(const key of ['0:1:2:9','0:0:1:1','1:2:3:2','2:1:1:0'])assert.throws(()=>parseRail(key+':'+slot,now));
  assert.throws(()=>parseRail('0:2:1:1:'+(slot+1),now));
});
test('walking up to station entrance offers the hall',()=>{
 const site={entrance:{x:614,z:-13}};
 assert.equal(cityAction({railway:[site]},{onFoot:{...site.entrance},datStartedAt:now,datClock:0}).kind,'rail-hall');
});
