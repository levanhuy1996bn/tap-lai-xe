import test from 'node:test';
import assert from 'node:assert/strict';
import {householdAction,canView,permission,available,location,spot,people,day,hour} from '../src/game/household.js';
import {advanceNeighbors} from '../src/game/neighbors.js';
import {initialProfile,careerRun} from '../src/game/career.js';
function family(){
  let p=initialProfile(),now=1e12;
  const act=k=>{
    p=householdAction(p,k,'id'+p.revision,now);
    return p.driver_life.household;
  };
  const member=i=>{
    act('hello:'+i);act('visit:'+i);
    if(!p.driver_life.household.id)act('create:'+i);
    const h=act('invite:'+i+':1');now=h.invite.at;act('join:'+i);
  };
  return {act,member,get p(){return p},get h(){return p.driver_life.household},set now(t){now=t},advance(t){now+=t}};
}
test('76 · hạn mức tương tác, từ chối và xóa quan hệ',()=>{
  const s=family();s.act('hello:0');s.act('decline:0');
  assert.throws(()=>s.act('help:0'));s.act('visit:0');assert.throws(()=>s.act('visit:0'));
  assert.equal(s.h.links[0].score,10);s.advance(day);s.act('help:0');
  assert.equal(s.h.links[0].score,15);s.act('end:0');assert.throws(()=>s.act('hello:0'));
  s.advance(day);s.act('hello:0');assert.equal(s.h.links[0].score,5);
});
test('76 · bốn quyền độc lập và quỹ tách khỏi ví',()=>{
  const s=family();s.member(1);
  for(let i=0;i<4;i++)assert.throws(()=>s.act('task:1:'+i));
  s.act('give:1');s.act('share:1');assert.throws(()=>s.act('share:1'));
  for(const [task,bit] of [0,3,1,2].entries()){
    s.act('right:1:'+bit);assert.ok(permission(s.h,1,bit));
    s.act('task:1:'+task);assert.throws(()=>s.act('task:1:'+task));s.act('right:1:'+bit);
    assert.equal(s.h.members[1].mask,0);
  }
  assert.equal(s.h.fund,1000);assert.equal(s.p.balance,19000);
  s.act('leave:1');assert.equal(s.h.contributions[1],500);assert.throws(()=>s.act('share:1'));
});
test('76 · đổi lịch, giới hạn ghế, ảnh riêng và rời hộ rồi gia nhập lại',()=>{
  const s=family();
  for(const i of [0,2,4,6])s.member(i);
  s.act('book:0:4');s.act('add:2');s.act('add:4');assert.throws(()=>s.act('add:6'));
  assert.throws(()=>s.act('book:2:0'));assert.throws(()=>s.act('shift:0'));
  const t=s.h.plan.at;s.act('later:0');assert.ok(s.h.plan.at>t);
  assert.ok(available(s.h,s.h.plan.guests,s.h.plan.at));
  s.now=s.h.plan.at+10000;s.act('meet:2');assert.ok(s.h.album[0].late);
  assert.ok(!canView(s.h,s.h.album[0],0));s.act('privacy:2:0');
  assert.ok(canView(s.h,s.h.album[0],0));assert.ok(!canView(s.h,s.h.album[0],6));
  s.act('leave:0');assert.ok(!canView(s.h,s.h.album[0],0));
  s.advance(day);s.act('invite:0:0');s.advance(3100);s.act('join:0');
  assert.ok(!canView(s.h,s.h.album[0],0));
});
test('76 · một tuần qua nhiều vùng, di chuyển nhà và thay đổi ca',()=>{
  const {route,car}=careerRun(initialProfile());
  const s=family();s.member(0);s.act('hello:3');s.act('move:3');
  const start=7000000*day-s.h.epoch;
  assert.equal(location(s.h,0,start+9*hour),'hospital');s.act('shift:0');
  assert.notEqual(location(s.h,0,start+9*hour),'hospital');
  const former=spot(route,s.p,0,start);
  assert.notEqual(spot(route,{...s.p,home:'grove'},0,start).x,former.x);
  assert.ok(spot(route,s.p,3,start).x>2000);
  const original=Date.now;
  try{
    car.residentContext=s.p;car.trafficQuality='ultra';
    for(let tick=0;tick<7*24;tick++){
      const at=start+tick*hour;Date.now=()=>at;
      const ids=new Set();
      for(const {id} of people){
        const target=spot(route,s.p,id,at);
        car.onFoot={x:target.x,z:target.z+3};car.nextNeighbors=0;
        advanceNeighbors(route,car,0,false);
        const shown=car.neighbors.filter(n=>n.resident);
        assert.equal(shown.length,new Set(shown.map(n=>n.id)).size);
        for(const n of shown){
          assert.deepEqual(n.pose,spot(route,s.p,n.resident.id,at));
          ids.add(n.id);
        }
      }
      assert.equal(ids.size,8);
    }
  }finally{Date.now=original}
});
test('76 · quyền vào nhà quyết định vị trí và việc đưa đón kết thúc đúng giờ',()=>{
  const s=family();s.member(0);
  const route={residences:[{key:'room',x:12,z:13,sign:1}]};
  s.now=7000000*day-s.h.epoch;
  const at=7000000*day-s.h.epoch;
  assert.match(spot(route,s.p,0,at).label,/Trước cửa/);
  s.act('right:0:0');assert.equal(spot(route,s.p,0,at).x,12.26);
  s.act('right:0:1');s.act('task:0:2');assert.equal(location(s.h,0,at),'school');
  assert.equal(location(s.h,0,at+20000),'home');
  s.act('right:0:0');assert.match(spot(route,s.p,0,at+21000).label,/Trước cửa/);
});
test('76 · mọi loại hẹn đều chặn đến sớm, quá giờ và giữ trùng',()=>{
  const s=family();s.member(4);
  for(let k=0;k<6;k++){
    s.act('book:4:'+k);
    assert.throws(()=>s.act('meet:4'));assert.throws(()=>s.act('book:4:1'));
    s.now=s.h.plan.at+hour;
    assert.throws(()=>s.act('meet:4'));s.act('later:4');s.now=s.h.plan.at;
    s.act('meet:4');assert.equal(s.h.album[0].kind,k);
  }
});
