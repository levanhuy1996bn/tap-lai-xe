import test from 'node:test';
import assert from 'node:assert/strict';
import {schedule,suggest,currentLeg,planKey} from '../src/game/itinerary.js';
import {nextCoach} from '../src/game/coach.js';
const start=Date.UTC(2026,11,22,16,58,17);
const request={origin:1,start,deadline:start+1800000,budget:20000,buffer:30};
test('khứ hồi tính cả vé tàu về, phòng và thời gian chờ đúng chuyến',()=>{
  const [p]=suggest({...request,hotel:true,destination:'bay'});
  assert.equal(p.cost,20000);
  assert.equal(p.legs.length,8);
  let t=start;
  for(const leg of p.legs){
    assert.ok(leg.begin-t>=30000);
    if(leg.id.startsWith('coach'))assert.equal(leg.begin,nextCoach(t+30000));
    t=leg.end;
  }
  assert.equal(p.end,t);
  assert.equal(p.legs.at(-1).fare,0);
  assert.equal(p.legs.find(l=>l.id==='port').end-p.legs.find(l=>l.id==='port').begin,41000);
});
test('không gợi ý lịch vượt ngân sách, giờ về hoặc thiếu thời gian nối chuyến',()=>{
  const q={...request,mode:'air',destination:'bay',hotel:true,budget:24000};
  const [p]=suggest(q);
  assert.equal(p.cost,24000);
  assert.equal(p.legs[0].end-p.legs[0].begin,107000);
  for(const change of [{budget:23999},{deadline:start},{origin:3},{buffer:9},{buffer:601},{budget:NaN}]){
    assert.equal(suggest({...q,...change}).length,0);
  }
  const short=schedule({...request,air:false});
  assert.equal(suggest({...request,deadline:short.end-1}).length,0);
  assert.equal(suggest({...request,deadline:short.end}).length,1);
});
test('lịch bám phòng, điểm tham quan, hai lượt tàu và đúng bến về',()=>{
  const p={...suggest(request)[0],returns:2,checked:[]};
  const life={arrival:3,visit:{back:1},bayReturns:2};
  const current=()=>p.legs[currentLeg(p,life)]?.id;
  assert.equal(current(),'room');
  life.visit.room=true;
  assert.equal(current(),'beach');
  p.checked.push('beach','gift');
  assert.equal(current(),'port');
  life.bayTrip={stage:'island'};
  assert.equal(current(),'island');
  life.bayTrip={back:true};
  assert.equal(current(),'boatBack');
  delete life.bayTrip;life.bayReturns++;
  assert.equal(current(),'coachBack');
  life.arrival=1;p.arrived=true;
  assert.equal(current(),undefined);
  assert.notEqual(planKey('a'),planKey('b'));
  assert.notEqual(planKey(),planKey('a'));
});

test('thực hiện lịch bằng vé thật trong game, nhận phòng và trở về vừa hết 20.000 đ',async()=>{
  const {tripAction,parkingKey,stops}=await import('../src/game/city-trips.js');
  const {bayAction}=await import('../src/game/bay-trip.js');
  const plan={...suggest(request)[0],checked:[],returns:0};
  let p={balance:20000,revision:0,driver_life:{}};
  const car={x:1,z:1,yaw:0,onFoot:stops[1]};
  for(const [i,leg] of plan.legs.entries()){
    // The island stay ends when the passenger actually buys the return ticket.
    if(leg.id!=='boatBack')assert.equal(currentLeg(plan,p.driver_life),i);
    const before=p.balance;
    if(leg.id.startsWith('coach')){
      const back=leg.id==='coachBack';
      car.onFoot=back?{x:0,z:0}:stops[1];
      p=tripAction(p,'trip_book',back?'3:1:1:0':'1:3:1:0','seat',car,leg.begin-1);
      p=tripAction(p,'trip_board',parkingKey(car),'board',car,leg.begin-1);
      assert.equal(p.driver_life.ticket.until,leg.end);
      p=tripAction(p,'trip_arrive','seat','arrive',car,leg.end);
      plan.arrived=true;
    }else if(leg.id==='room'){
      car.onFoot={x:-16,z:0};
      p=tripAction(p,'trip_coast','room','room',car,leg.begin);
    }else if(['port','boatBack'].includes(leg.id)){
      for(const key of ['A1','bags:0','board'])p=bayAction(p,key,leg.begin);
      assert.equal(currentLeg(plan,p.driver_life),i);
      p=bayAction(p,'sail',leg.begin+4500);
      p=bayAction(p,'land',leg.end-4500);
      p=bayAction(p,'claim',leg.end);
    }else plan.checked.push(leg.id);
    assert.equal(before-p.balance,leg.fare);
  }
  assert.equal(p.balance,0);
  assert.equal(p.driver_life.arrival,plan.origin);
  assert.equal(currentLeg(plan,p.driver_life),plan.legs.length);
});
