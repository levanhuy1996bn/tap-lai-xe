import test from 'node:test';
import assert from 'node:assert/strict';
import {board,groundBoard,terminalNear,terminalStep,ticketCode,tags,busMs} from '../src/game/terminal.js';
import {airportJobs,flight} from '../src/game/airport.js';

test('Bắc Thành and Hải Minh share departure, arrival and job clocks',()=>{
  for(let now=120000;now<240000;now+=1000){
    const b=board(false,now),h=board(true,now);
    assert.equal(b.status,flight(now).status);
    assert.equal(h.outbound,b.inbound);
    assert.equal(b.outbound,h.inbound);
    assert.equal(board(true,b.departure+5000).landed,b.departure+5000);
    assert.equal(board(false,h.departure+5000).landed,h.departure+5000);
    assert.deepEqual(groundBoard(now).map(j=>j.kind),Object.keys(airportJobs));
  }
  assert.equal(terminalNear({x:1060,z:-748}),false);
  assert.equal(terminalNear({onFoot:{x:1060,z:-748}}),true);
  assert.equal(terminalNear({onFoot:{x:1165,z:-804}}),false);
});
for(const coast of [false,true])for(const bags of [0,1,2]){
  test('Terminal '+(coast?'HM':'BT')+' · '+bags+' bags',()=>{
    let t={stage:'board'},now=coast?180000:120000;
    const act=k=>t=terminalStep(t,k,coast,now);
    act('depart');
    assert.throws(()=>act('bags:3'));
    act('bags:'+bags);
    assert.throws(()=>act('invalid'));
    act(ticketCode(t));
    const gate=board(coast,now).gate;
    assert.throws(()=>act(gate));
    now+=15000;
    assert.throws(()=>act(coast?'A1':'H1'));
    act(gate);
    act('bus');
    assert.throws(()=>act('exit'));
    now+=busMs;
    act('exit');
    assert.equal(t.stage,'aircraft');
    act('arrive');
    now+=busMs;
    act('exit');
    assert.throws(()=>act('another-bag'));
    for(const tag of tags(t)){
      act(tag);
      assert.throws(()=>act(tag));
    }
    assert.equal(t.stage,'complete');
    assert.equal(t.claimed.length,bags);
  });
}
test('missed gate needs fresh pass, no stale ticket reuse',()=>{
  let t=terminalStep({stage:'board'},'depart',false,120000);
  const old=ticketCode(t);
  assert.throws(()=>terminalStep(t,'bags:1',false,t.slot));
  t=terminalStep({stage:'board'},'depart',false,t.slot-1);
  assert.notEqual(ticketCode(t),old);
  assert.throws(()=>terminalStep({...t,stage:'security'},old,false,175000));
});
