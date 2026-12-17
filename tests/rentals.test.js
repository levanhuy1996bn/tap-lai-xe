import test from 'node:test';
import assert from 'node:assert/strict';
import {assigned,businessAction,canAssign,rentalSlot,rentQuote} from '../src/game/business.js';
import {guestAction} from '../src/game/career.js';

const p={owned:['xforce','truck-c1','vf3'],vehicle:'xforce',balance:50000,revision:5};
test('Cho thuê · giữ cọc riêng, khóa xe, tất toán đúng hạn một lần',()=>{
  const a=guestAction(p,'rent_out','vf3:6','request');
  const s=a.business[rentalSlot('vf3')].shift;
  assert.equal(a.balance,p.balance);
  assert.equal(s.deposit,80000);
  assert.equal(s.net,96000);
  assert.ok(assigned(a,'vf3')&&!canAssign(a,'vf3'));
  for(const action of ['select','sell'])assert.throws(()=>guestAction(a,action,'vf3','x'));
  assert.throws(()=>guestAction(a,'rent_out','vf3:2','x'));
  const b=businessAction(a,'rent_out','truck-c1:2',0);
  const close=(profile,now)=>businessAction(profile,'rent_return','vf3:'+s.id,now);
  assert.throws(()=>close(b,s.due-1));
  const c=close(b,s.due);
  assert.equal(c.balance,p.balance+s.net);
  assert.ok(canAssign(c,'vf3')&&assigned(c,'truck-c1'));
  assert.equal(c.business.rental_vf3.last.id,s.id);
  assert.throws(()=>close(c,s.due+1));
});
test('Cho thuê · hạn hợp đồng, xe dự phòng và giá theo hệ kinh tế',()=>{
  for(const key of ['vf3:0','vf3:2:0','vf3:99','xforce:2','coach:6'])
    assert.throws(()=>businessAction(p,'rent_out',key));
  for(const props of [{active:{}},{garage:{vf3:{damage:100}}},{garage:{vf3:{energy:0}}},{business:{shop:{shift:{vehicle:'vf3'}}}}])
    assert.throws(()=>businessAction({...p,...props},'rent_out','vf3:2'));
  assert.equal(rentQuote({...p,owned:['dat-city-bike','vf3']},'vf3',12).net,1920000);
});
