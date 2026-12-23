import assert from 'node:assert/strict';
import test from 'node:test';
import {parishPlan} from '../src/game/parish-plan.js';
import {sanctuaries,reredos} from '../src/game/sanctuary.js';

test('Mỗi giáo xứ có nền thánh giá và kính màu riêng',()=>{
  for(const i of [3,5])assert.equal(new Set(parishPlan.map(p=>sanctuaries[p.id][i])).size,11);
});
for(const site of parishPlan)test(site.name+' · thánh giá gỗ, tượng nổi và bảng INRI',()=>{
  const parts=[],blocks=[];
  reredos(site,{box:(...b)=>blocks.push(b),ring:()=>{},add:(...p)=>parts.push(p)},4,1);
  const upright=blocks.find(([,x,,z,w,h])=>x===0&&z===-21.04&&h>3&&w<.3);
  assert.ok(upright);
  assert.ok(blocks.some(([,x,y,,w])=>x===0&&y>4&&w>2.6));
  assert.ok(blocks.some(([,x,y,,w])=>x===0&&y>4.8&&w===.55));
  const sculpture=parts.filter(([,,,,z])=>z>upright[3]);
  assert.ok(sculpture.length>40);
  assert.ok(sculpture.some(([,c,x])=>x< -1));
  assert.ok(sculpture.some(([,c,x])=>x>1));
  for(const [g] of sculpture)assert.ok(g.attributes.position.array.every(Number.isFinite));
});

import {sculpture} from '../src/game/devotional-art.js';
for(const name of ['mary','peter','joseph'])test(name+' · hình học tượng ở hai mức chi tiết',()=>{
  const [normal,low]=[false,true].map(compact=>sculpture(name,compact));
  for(const g of [normal,low]){
    const {position,normal,color}=g.attributes;
    for(const attr of [position,normal,color]){
      assert.equal(attr.count,position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(g.index.array.every(i=>i<position.count));
    g.computeBoundingBox();
    assert.equal(g.boundingBox.min.y,0);
    assert.ok(g.boundingBox.max.y<1.8&&g.boundingBox.max.y>1.7);
    assert.ok(g.boundingBox.max.x<.45&&g.boundingBox.min.x>-.45);
  }
  assert.ok(low.index.count<normal.index.count);
  normal.dispose();low.dispose();
});

for(const role of ['mother','father','child'])test(role+' · chân dung trong máng cỏ',()=>{
  const figures=[false,true].map(low=>sculpture(role,low));
  for(const g of figures){
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
    g.computeBoundingBox();
    assert.ok(g.boundingBox.max.y>(role==='child'?.12:1.2));
    assert.ok(g.boundingBox.max.y<(role==='child'?.18:1.5));
  }
  assert.ok(figures[0].index.count>figures[1].index.count);
  figures.forEach(g=>g.dispose());
});
