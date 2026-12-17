import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFor,packages,quote} from '../src/game/builds.js';
import {outfitsByRole} from '../src/game/outfits.js';
import {outfitSlots} from '../src/game/appearance.js';
import {SELECTABLE_VEHICLES} from '../src/vehicles.js';
import {stallBox,resetWalker,stepGarage} from '../src/game/walk-garage.js';

test('showroom display vehicles are reachable and block the walker',()=>{
  for(const model of SELECTABLE_VEHICLES){
    const box=stallBox(model,1),walker=resetWalker(),keys=new Set(['w']);
    let index;
    for(let i=0;i<200;i++)index=stepGarage(walker,keys,.025,1,[null,box,null]);
    assert.equal(index,1);
    assert.ok(walker.z>=box.z+box.h);
  }
});
test('preview preserves paid upgrades and skips unsupported exterior parts',()=>{
  const vehicle='truck-c1',model=SELECTABLE_VEHICLES.find(v=>v.id===vehicle);
  const p={vehicle,garage:{[vehicle]:{engine:3}},balance:123};
  const before=structuredClone(p);
  for(const pack of packages){
    const draft=buildFor(model,p,pack);
    assert.equal(draft.engine,3);
    assert.equal(draft.wing,0);
    assert.ok(quote(p,draft).price>0);
    assert.deepEqual(p,before);
  }
});
test('wardrobe suggestions fit cosmetic slots without changing face or hair',()=>{
  const slots=outfitSlots(outfitsByRole.map(item=>({...item,skin:1,cut:2,hair:0,face:3})));
  for(const look of slots){
    assert.equal(look.face,3);
    assert.equal(look.cut,2);
    assert.ok(look.accessory>0);
  }
});
