import assert from 'node:assert/strict';
import test from 'node:test';
import {shrines} from '../src/game/shrine.js';
import {grottoLandscape} from '../src/game/grotto.js';

for(const id of Object.keys(shrines))test(id+' · thác và ánh sáng ổn định khi đổi cấu hình',()=>{
  const low=grottoLandscape(id,true),full=grottoLandscape(id,false);
  assert.ok(low.cliff.attributes.position.count<full.cliff.attributes.position.count);
  assert.ok(low.ivy.attributes.position.count<full.ivy.attributes.position.count);
  assert.deepEqual(low.bulbs.attributes.position.array,full.bulbs.attributes.position.array);
  assert.deepEqual(low.cascade.attributes.position.array,full.cascade.attributes.position.array);
  for(const scene of [low,full]){
    const {cascade,fallX}=scene;
    cascade.computeBoundingBox();
    const {min,max}=cascade.boundingBox;
    assert.ok(Math.min(Math.abs(min.x),Math.abs(max.x))>1.5);
    assert.ok(max.z<1.46&&min.z>.75);
    assert.ok(min.y<.355&&max.y>2);
    assert.ok(min.x>fallX-.68&&max.x<fallX+.68);
    for(const g of [scene.cliff,scene.ivy,scene.bulbs,cascade]){
      for(const attr of Object.values(g.attributes)){
        assert.equal(attr.count,g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      g.dispose();
    }
  }
});
