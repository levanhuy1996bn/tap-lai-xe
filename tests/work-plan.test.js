import test from 'node:test';
import assert from 'node:assert/strict';
import {initialProfile,market,canDrive,offer} from '../src/game/career.js';
import {finishChanges,liveries} from '../src/game/garage.js';
import {outfitSlots} from '../src/game/appearance.js';
import {jobList,purchasePlan} from '../src/game/work-plan.js';

const legacy=()=>({...initialProfile(),vehicle:'xforce',owned:['xforce']});
test('three wardrobe slots discard invalid indices and unrelated fields',()=>{
  const outfit={shirt:3,hair:2,skin:3,pants:0,accessory:1};
  assert.deepEqual(outfitSlots([{...outfit,xp:900},{...outfit,shirt:-1},{...outfit,hair:8},outfit]),[outfit,null,null]);
  assert.deepEqual(outfitSlots(null),[null,null,null]);
});
test('livery preview tracks only unsaved parts and respects transit limitations',()=>{
  const p=legacy(),model=market(p).fleet[0],look=liveries[0];
  assert.deepEqual(finishChanges(model,p,look),['paint','rim','stripe']);
  assert.deepEqual(finishChanges({...model,transitId:'bus'},p,look),['paint']);
  p.paints.xforce=look.paint;
  assert.deepEqual(finishChanges(model,p,look),['rim','stripe']);
  assert.deepEqual(finishChanges(model,{...p,garage:{xforce:look}},look),[]);
});
test('vehicle goals use current market, separate XP and cash, and only ten recent fares',()=>{
  const p=initialProfile();
  assert.equal(purchasePlan(p,'unknown').trips,null);
  p.history=Array.from({length:11},(_,i)=>({reward:i===10?999999:50000}));
  const plan=purchasePlan(p,'dat-road-bike');
  assert.deepEqual([plan.count,plan.total,plan.missing,plan.trips,plan.xp],[10,500000,280000,6,100]);
  assert.equal(purchasePlan(legacy(),'vf3').price,35000000);
  p.owned=market(p).fleet.map(v=>v.id);
  assert.equal(purchasePlan(p,'vf3').target,undefined);
});
test('job comparisons preserve quotes and never hide an active job',()=>{
  const p={...legacy(),xp:500};
  for(const [sort,score] of Object.entries({rate:j=>j.quoted/j.metres,xp:j=>j.xp,fare:j=>j.quoted,distance:j=>-j.metres})){
    const list=jobList(p,sort,true);
    assert.ok(list.length>1);
    list.forEach((j,i)=>{
      assert.ok(canDrive(p,j.kind));
      assert.equal(j.reward,offer(p,j.kind).reward);
      if(i)assert.ok(score(j)<=score(list[i-1]));
    });
  }
  p.active={kind:'taxi',start:1,end:0};
  assert.deepEqual(jobList(p,'fare',true).map(j=>j.kind),['taxi']);
});

test('wardrobe keeps optional styles, strips unrelated data and accepts old looks',()=>{
  const old={skin:0,hair:2,pants:1,accessory:0,shirt:2};
  const next={...old,cut:3,face:1,top:2};
  assert.deepEqual(outfitSlots([old,{...next,balance:99},{...next,top:4}]),[old,next,null]);
});
