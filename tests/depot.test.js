import test from 'node:test';
import assert from 'node:assert/strict';
import {depotStep,newDepot,weight,complete} from '../src/game/depot.js';
const run=(s,steps)=>steps.split(' ').reduce(depotStep,s);
test('Kho · vào kho, lái xe nâng xếp A và C',()=>{
  let s=run(newDepot(),'right mount right right up lift right right right right lift');
  assert.equal(weight(s),1200);
  assert.equal(complete(s),false);
  s=run(s,'left left left left down down lift right right right right lift');
  assert.equal(complete(s),true);
  assert.equal(s.cargo,null);
  assert.equal(weight(run(s,'lift lift')),2600);
});
test('Kho · chặn quá tải và cho trả pallet B',()=>{
  const s=run(newDepot(),'right mount right right up lift right right right right lift left left left left down lift right right right right down lift');
  assert.match(s.message,/Quá tải/);
  assert.equal(weight(s),1200);
  assert.equal(run(s,'up left left left left lift').cargo,null);
});
