import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,guestAction} from '../src/game/career.js';
import {capital,companies,businessAction,shiftMs} from '../src/game/business.js';
import {pathways,companyFor,enterpriseReport,pathway} from '../src/game/enterprise.js';
import {venues,orderFor} from '../src/game/service-shift.js';

const base={...initialProfile(),xp:0,balance:100000000};
test('each job unlocks one company at lead rank, with full capital still due',()=>{
  assert.deepEqual(Object.keys(pathways).sort(),Object.keys(companies).sort());
  assert.deepEqual(Object.values(pathways).flat().sort((a,b)=>a-b),venues.map((_,i)=>i));
  for(const [v] of venues.entries()){
    const kind=companyFor(v);
    const player=n=>({...base,driver_life:{work:v<2?{points:n}:{skills:{[v]:n}}}});
    const cost=capital(base,kind);
    assert.throws(()=>guestAction(player(5),'invest',kind,'no'));
    assert.throws(()=>guestAction({...player(6),balance:cost-1},'invest',kind,'no'));
    const bought=guestAction(player(6),'invest',kind,'open');
    assert.equal(bought.balance,base.balance-cost);
    assert.equal(bought.xp,0);
    assert.throws(()=>guestAction(bought,'invest',kind,'again'));
    assert.equal(pathway(player(6),kind).qualified,true);
    assert.ok(guestAction({...base,xp:companies[kind].xp},'invest',kind,'legacy').business[kind]);
  }
});
test('player salary and NPC net are credited once, independent of settlement order',()=>{
  const opened=businessAction({...base,xp:300},'invest','tea');
  let p=businessAction(opened,'dispatch','tea:linh',0);
  const shift=p.business.tea.shift;
  const key='tea:'+shift.id;
  assert.throws(()=>businessAction(p,'settle',key,shiftMs-1));
  p=guestAction(p,'work_shift','start:1:0','start');
  for(let i=0;i<6;i++){
    const s=p.driver_life.work.shift;
    p=guestAction(p,'work_shift','pick:0:'+i+':'+orderFor(s).answer,'pick'+i);
  }
  for(const first of ['salary','business']){
    const earn=q=>guestAction(q,'work_shift','finish','done');
    const settle=q=>businessAction(q,'settle',key,shiftMs);
    const paid=first==='salary'?settle(earn(p)):earn(settle(p));
    assert.throws(()=>earn(paid));
    assert.throws(()=>settle(paid));
    const {total}=enterpriseReport(paid);
    assert.equal(total.salary,20000);
    assert.equal(total.net,shift.net);
    assert.equal(total.costs,shift.expenses+shift.wage);
    assert.equal(paid.balance-base.balance,total.salary+total.profit);
  }
});
test('fleet expenses, staff and branch investments count once, rentals are separate',()=>{
  const p={...base,business:{transport:{cost:100,branches:{city:20}},fleet_vy:{cost:10,gross:200,expenses:60,wages:15,travel:5},
    rental_vf3:{gross:300,expenses:50},flowers:{cost:10,gross:90,expenses:50}}};
  assert.deepEqual(enterpriseReport(p).total,{salary:0,investment:140,gross:290,costs:110,net:180,profit:40});
});
