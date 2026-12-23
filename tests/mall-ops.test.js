import {tripAction} from '../src/game/city-trips.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile} from '../src/game/career.js';
import {mallOperation,mallTime,lineFor,answer} from '../src/game/mall-ops.js';

const at=(h,day=2)=>({datClock:0,datStartedAt:(day*24+h-7)*3600000,onFoot:{x:420,z:-124}});
const act=(p,k,h=18,t=10000)=>mallOperation(p,k,at(h),t);
test('Hội cuối tuần, hàng chờ và mốc đóng cửa 22h',()=>{
  assert.equal(mallTime(at(12,1)).event,false);
  assert.equal(mallTime(at(12,3)).event,true);
  assert.equal(mallTime(at(8.99)).open,false);
  assert.equal(mallTime(at(9)).open,true);
  assert.equal(mallTime(at(21.99)).closing,true);
  for(const [hour,total] of [[10,18],[13,48],[14,18],[19,48],[21,18],[22,0]]){
    const line=lineFor(mallTime(at(hour)));
    assert.equal(line.total,total);
    assert.equal(line.visible.length,Math.min(total,6));
  }
  assert.deepEqual(lineFor(mallTime(at(18)),{step:1}).visible,[1,2,3,4,5,6]);
});
test('Ca bảo vệ và quản lý · phục vụ đúng thứ tự, giữ ca khi đóng cửa, trả lương đúng một lần',()=>{
  let p=initialProfile();
  for(const [role,pay] of [['guard',15000],['manager',20000],['kiosk',6000]]){
    const balance=p.balance;
    assert.throws(()=>act(p,role,22));
    p=act(p,role);
    assert.throws(()=>act(p,'guard'));
    assert.throws(()=>act(p,'finish'));
    for(let i=0;i<3;i++){
      const a=answer(p.driver_life.mallOps.shift);
      const key='serve:'+i+':'+a;
      assert.throws(()=>act(p,'serve:'+i+':'+(a+1)%3));
      assert.throws(()=>act(p,key,22));
      assert.throws(()=>mallOperation(p,key,{...at(10),onFoot:{x:333,z:-366}}));
      p=act(JSON.parse(JSON.stringify(p)),key);
      assert.throws(()=>act(p,key));
    }
    assert.throws(()=>act(p,'finish',18,12000));
    p=act(p,'finish',22,13000);
    assert.equal(p.balance,balance+pay);
    assert.throws(()=>act(p,'finish'));
  }
});
test('Không nhận ca khi bận, không trừ tiền thuê hai lần hoặc hoàn phí khi hủy',()=>{
  const p=initialProfile();
  assert.throws(()=>act({...p,balance:5999},'kiosk'));
  assert.throws(()=>act({...p,driver_life:{work:{shift:{}}}},'guard'));
  assert.throws(()=>act({...p,driver_life:{ticket:{}}},'manager'));
  const lease=act(p,'kiosk');
  assert.throws(()=>act(lease,'kiosk'));
  assert.equal(act(lease,'cancel').balance,14000);
  const coast=mallOperation({...p,driver_life:{arrival:3}},'manager',{...at(10),onFoot:{x:16,z:0}});
  assert.equal(coast.driver_life.mallOps.shift.site,3);
});

test('Bến Ngọc · nhận lại hành lý khi đóng cửa, quay về đô thị rồi tiếp tục ca tại đúng sảnh',()=>{
  const atMall=h=>({...at(h),onFoot:{x:16,z:0},careerCycle:true});
  const terminal={...at(22),onFoot:{x:0,z:0},careerCycle:true};
  let p={...initialProfile(),driver_life:{arrival:3,visit:{back:0}}};
  p=tripAction(p,'trip_coast','store','store',atMall(20));
  p=mallOperation(p,'guard',atMall(21),1000);
  p=mallOperation(p,'serve:0:0',atMall(21),2000);
  assert.throws(()=>mallOperation(p,'serve:1:1',atMall(22),3000));
  p=tripAction(p,'trip_coast','claim','claim',atMall(22));
  assert.equal(p.driver_life.visit.locker,false);
  const ride=(from,to,car,now)=>{
    p=tripAction(p,'trip_book',from+':'+to+':1:0','ticket',car,now);
    p=tripAction(p,'trip_board','none','board',car,now);
    p=tripAction(p,'trip_arrive','ticket','arrive',car,now+40000);
  };
  ride(3,0,terminal,3000);
  assert.equal(p.driver_life.arrival,0);
  assert.throws(()=>act(p,'serve:1:1'));
  ride(0,3,{...terminal,onFoot:{x:394,z:-113}},50000);
  p=mallOperation(p,'serve:1:1',atMall(10),91000);
  p=mallOperation(p,'serve:2:2',atMall(10),92000);
  p=mallOperation(p,'finish',atMall(10),93000);
  assert.equal(p.balance,23000);
});
