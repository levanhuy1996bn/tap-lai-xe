import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction} from '../src/game/career.js';
import {bayAction,bayFare,bayPlaces,bayProgress,passageMs,gangwayMs} from '../src/game/bay-trip.js';

const coast=(balance=8000)=>({...initialProfile(),balance,driver_life:{arrival:3,visit:{back:1,gift:true},parking:{pose:'none',origin:1}}});
function journey(balance){
  let p=coast(balance),now=100;
  function act(key){p=JSON.parse(JSON.stringify(bayAction(p,key,now)));return p.driver_life.bayTrip}
  function sail(seat,bags){
    const booked=act(seat);
    assert.equal(booked.seat,seat);
    assert.throws(()=>act('board'));
    assert.throws(()=>act('bags:3'));
    if(booked.back)assert.throws(()=>act('bags:'+((bags+1)%3)));
    act('bags:'+bags);
    assert.throws(()=>act('cancel'));
    assert.throws(()=>act('claim'));
    act('board');
    for(const [key,dt] of [['sail',gangwayMs],['land',passageMs],['claim',gangwayMs]]){
      assert.equal(bayProgress(p.driver_life.bayTrip,now),0);
      now+=dt-1;
      assert.throws(()=>act(key));
      now++;
      assert.equal(bayProgress(p.driver_life.bayTrip,now),1);
      act(key);
      assert.throws(()=>act(key));
    }
  }
  return {get profile(){return p},act,sail};
}
for(const [i,seat] of bayPlaces.entries())test('Khứ hồi · '+seat+' · giữ vé, kiện, nơi gửi xe và điểm trở về',()=>{
  const d=journey(),bags=i%3;
  d.sail(seat,bags);
  assert.deepEqual(d.profile.driver_life.bayTrip,{stage:'island',bags});
  assert.throws(()=>guestAction(d.profile,'captain','passenger','x',{}));
  assert.throws(()=>guestAction(d.profile,'trip_book','3:1:1:0','x',{}));
  const other=bayPlaces[5-i];
  d.sail(other,bags);
  const life=d.profile.driver_life;
  assert.equal(life.bayTrip,undefined);
  assert.equal(life.bayReturns,1);
  assert.equal(life.arrival,3);
  assert.deepEqual(life.visit,coast().driver_life.visit);
  assert.deepEqual(life.parking,coast().driver_life.parking);
  assert.equal(d.profile.balance,8000-bayFare(seat)-bayFare(other));
});
test('Đảm bảo đủ tiền về, hoàn ở từng bờ và chặn hoàn lặp',()=>{
  const d=journey(4000);
  assert.throws(()=>d.act('C1'));
  d.act('A1');
  d.act('cancel');
  assert.throws(()=>d.act('cancel'));
  assert.equal(d.profile.balance,4000);
  d.sail('A2',2);
  assert.throws(()=>d.act('C2'));
  d.act('B1');
  d.act('cancel');
  assert.throws(()=>d.act('cancel'));
  assert.deepEqual(d.profile.driver_life.bayTrip,{stage:'island',bags:2});
  d.sail('B2',2);
  assert.equal(d.profile.balance,0);
});
test('Chặn sai thành phố, vé xe, ca khác và mã ghế lạ',()=>{
  assert.throws(()=>bayAction(initialProfile(),'A1'));
  for(const other of [{ticket:{}},{work:{shift:{}}},{captain:{}},{arrival:0}]){
    const p=coast();
    Object.assign(p.driver_life,other);
    assert.throws(()=>bayAction(p,'A1'));
  }
  assert.throws(()=>bayAction(coast(),'D1'));
  const paid=guestAction(coast(),'bay_trip','C2','id',{});
  assert.equal(paid.transactions[0].amount,-4000);
});
