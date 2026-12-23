import assert from 'node:assert/strict';
import test from 'node:test';
import {guestAction,initialProfile,readGuest} from '../src/game/career.js';
import {tripAction,parkingKey} from '../src/game/city-trips.js';
import {carrierAction,periods} from '../src/game/carrier-duty.js';
import {bayAction} from '../src/game/bay-trip.js';

const now=Date.UTC(2026,11,22,4);
const base=initialProfile(),car={x:390,z:-113,yaw:0,onFoot:{x:394,z:-113}};
const restore=p=>readGuest({getItem:()=>JSON.stringify(p)});
const trip=(p,op,key,at=now)=>tripAction(restore(p),'trip_'+op,key,'abc',car,at);
const book=(at=now+60000)=>trip(base,'book','0:3:6:2@'+at);
test('đổi giờ giữ vé, giường và hành lý, hủy chỉ hoàn một lần',()=>{
  const paid=book();
  const changed=trip(paid,'change','abc@'+(now+90000));
  assert.equal(changed.balance,8000);
  assert.deepEqual(changed.driver_life.ticket,{...paid.driver_life.ticket,scheduled:now+90000});
  const refund=trip(changed,'cancel','abc');
  assert.equal(refund.balance,base.balance);
  assert.throws(()=>trip(refund,'cancel','abc'));
  assert.throws(()=>trip(changed,'change','xyz@'+(now+20000)));
  assert.throws(()=>trip(changed,'book','0:3:6:2'));
});
test('không cho đặt giờ quá hạn, sai nhịp, ngoài 24 giờ, tuyến nội đô hoặc thiếu tiền',()=>{
  for(const bad of [now,now-1,now+1,now+86410000,'1e12',null,''])assert.throws(()=>book(bad));
  assert.throws(()=>trip(base,'book','0:1:1:0@'+(now+60000)));
  assert.throws(()=>trip({...base,balance:11999},'book','0:3:1:0@'+(now+60000)));
  assert.equal(book(now+86400000).balance,8000);
});
test('lỡ chuyến được đổi, tải lại khi chờ và nghỉ không đổi hạn hoặc tính thêm tiền',()=>{
  const p=book();
  assert.throws(()=>trip(p,'board',parkingKey(car),now+60000));
  const next=trip(p,'change','abc@'+(now+90000),now+65000);
  const aboard=trip(next,'board',parkingKey(car),now+80000);
  const end=now+114000;
  assert.equal(restore(aboard).driver_life.ticket.until,end);
  assert.throws(()=>trip(aboard,'change','abc@'+(now+130000)));
  assert.throws(()=>trip(aboard,'cancel','abc'));
  assert.throws(()=>trip(aboard,'arrive','abc',end-1));
  const rest=trip(aboard,'mid','abc',end-12000);
  const continued=trip(rest,'resume','abc',end+50000);
  const arrived=trip(continued,'arrive','abc',end+59000);
  assert.equal(arrived.balance,8000);
  assert.equal(arrived.driver_life.arrival,3);
  assert.throws(()=>trip(arrived,'arrive','abc',end+59000));
});
test('hồ sơ chưa có driver_life, vé cũ linh hoạt và vé cũ đang chạy thiếu departs',()=>{
  assert.deepEqual(restore(base),base);
  const paid=trip(base,'book','0:3:1:0');
  assert.equal(paid.driver_life.ticket.scheduled,undefined);
  const aboard=trip(paid,'board',parkingKey(car));
  delete aboard.driver_life.ticket.departs;
  const arrived=trip(aboard,'arrive','abc',now+34000);
  const back=trip(arrived,'book','3:0:1:0@'+(now+80000),now+34000);
  assert.equal(trip(back,'cancel','abc').balance,8000);
});
test('hoàn vé tàu không nhân đôi, giữ đủ tiền chiều về',()=>{
  const p={...base,driver_life:{arrival:3,visit:{back:0}}};
  assert.throws(()=>bayAction({...p,balance:3999},'A1'));
  const paid=bayAction(p,'C2');
  const refunded=bayAction(restore(paid),'cancel');
  assert.equal(refunded.balance,p.balance);
  assert.throws(()=>bayAction(refunded,'cancel'));
});
test('khôi phục bước bàn giao của ba nghề, không trả lương khi hủy hoặc lặp lại',()=>{
  let p={...base,driver_life:{arrival:3,visit:{back:0}}};
  for(const [slot,role] of periods.entries()){
    const before=p.balance;
    p=carrierAction(p,'start:'+slot,0);
    assert.equal(carrierAction(restore(p),'abort').balance,before);
    for(const [i,key] of role.steps.entries()){
      p=carrierAction(restore(p),key,(i+1)*30000);
      assert.equal(p.balance,i===role.steps.length-1?before+role.pay:before);
    }
    assert.throws(()=>guestAction(restore(p),'carrier',role.steps.at(-1),'retry'));
  }
  assert.equal(p.balance,325000);
});
