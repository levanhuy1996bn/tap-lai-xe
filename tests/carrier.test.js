import test from 'node:test';
import assert from 'node:assert/strict';
import {businessAction,transportQuote} from '../src/game/business.js';
import {fleetTotals,hoursUsed} from '../src/game/carrier.js';

const base={owned:['xforce','vf3','truck-c1'],vehicle:'xforce',balance:30000000,xp:3000,revision:1};
const midnight=Date.UTC(2026,11,17,17);
test('Công ty · giữ ca cũ, cộng đúng chi nhánh và khóa giờ theo ngày Việt Nam',()=>{
  let p=base;
  const run=(a,key,now=midnight)=>p=businessAction({...p,revision:p.revision+1},a,key,now);
  assert.throws(()=>run('brand','truck:Sao Việt'));
  run('invest','transport');
  for(const key of ['invalid:Vận tải','anchor:XX','truck:ABC:123','truck:<script>'])assert.throws(()=>run('brand',key));
  run('brand','anchor:Vận tải Sao Việt');
  run('recruit','vy');
  assert.throws(()=>run('branch','city'));
  for(let i=0;i<3;i++){
    run('haul','vy:vf3:regional',midnight+i*14400000);
    const s=p.business.fleet_vy.shift;
    run('payout','vy:'+s.id,s.due);
  }
  assert.throws(()=>run('haul','vy:vf3:local',midnight+86400000-1),/Daily/);
  assert.equal(hoursUsed(p.business.fleet_vy,midnight+86400000),0);
  run('haul','vy:vf3:regional',midnight+86400000);
  const locked=p.business.fleet_vy.shift;
  run('branch','city');
  assert.equal(locked.net,185000);
  assert.equal(transportQuote(p,'vy','regional').net,215000);
  assert.equal(transportQuote(p,'lan','airport').net,265000);
  assert.throws(()=>run('branch','city'));
  assert.throws(()=>run('branch','port'));
  assert.equal(p.business.transport.name,'Vận tải Sao Việt');
  const total=fleetTotals(p.business);
  assert.equal(total.wage,180000);
  assert.equal(total.travel,120000);
  assert.equal(total.profit,p.balance-base.balance);
});
test('Chi nhánh · tính theo nền kinh tế và kiểm tra vốn',()=>{
  const p={...base,owned:[...base.owned,'dat-city-bike'],business:{transport:{},fleet_son:{count:10}}};
  assert.throws(()=>businessAction({...p,balance:23999999},'branch','port'));
  const next=businessAction(p,'branch','port');
  assert.equal(next.balance,6000000);
  assert.equal(transportQuote(next,'son','depot').bonus,950000);
  assert.equal(transportQuote(next,'son','port').bonus,950000);
});
