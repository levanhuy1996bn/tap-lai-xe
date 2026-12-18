import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProfile} from './legacy-profile.js';
import {guestAction,offer} from '../src/game/career.js';
import {contact,regulars} from '../src/game/regulars.js';

const goal={x:0,z:0,speed:0,damage:0};
function ride(p,key,damage=0){
  const id=String(p.revision);
  const order=guestAction(p,'accept',key,id);
  const loaded=guestAction(order,'pickup',null,id,goal,goal);
  return guestAction(loaded,'deliver',null,id,{...goal,damage},goal);
}
test('Khách quen · nhớ đúng người, không cộng chuyến hủy, trả thưởng một lần',()=>{
  let p={...legacyProfile(),xp:500};
  assert.throws(()=>ride(p,'npc:2:quiet'));
  p=ride(p,'taxi');
  const [who]=regulars(p);
  assert.equal(who.trust,2);
  const key='npc:'+who.id+':chat';
  assert.throws(()=>ride(p,key+':deal'));
  const order=guestAction(p,'accept',key,'cancel');
  assert.equal(offer(order,'taxi').customer,who.name);
  assert.notEqual(order.active.end,who.id);
  assert.deepEqual(regulars(guestAction(order,'cancel',null,'cancel')),[who]);
  p=ride(p,key);
  assert.equal(contact(p,who.id).trust,4);
  assert.equal(contact(p,who.id).reply,'chat');
  const deal='npc:'+who.id+':quiet:deal';
  p=ride(p,deal,3);
  assert.equal(contact(p,who.id).progress,0);
  for(let i=1;i<=4;i++){
    p=ride(p,deal);
    const person=contact(p,who.id);
    assert.equal(person.trust,5);
    assert.equal(person.reply,'quiet');
    assert.equal(person.progress,i%3);
    assert.equal(p.history[0].bonuses.regular,i===3?120000:undefined);
    assert.equal(regulars(p).length,1);
  }
  assert.throws(()=>ride({...p,vehicle:'truck-c1'},key));
});
