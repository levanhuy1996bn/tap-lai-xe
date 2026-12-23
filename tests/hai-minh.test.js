import test from 'node:test';
import assert from 'node:assert/strict';
import {sample,routes,span,advance,departure} from '../src/game/hai-minh-pilot.js';
import {buildRegion,survey,inspectLeg} from '../tools/hai-minh-survey.mjs';

for(const [kind,r] of Object.entries(routes)){
  test('Hải Minh · '+kind+' khứ hồi qua ranh giới',()=>{
    const duration=(span+2*r.x)/r.speed;
    const mid=advance(departure(kind),duration/2);
    assert.equal(advance(JSON.parse(JSON.stringify(mid)),duration).t,1);
    assert.equal(sample(kind,.5).localX,-span/2);
    for(const t of [0,.25,.5,.75,1]){
      const a=sample(kind,t),b=sample(kind,1-t,true);
      for(const key of ['x','localX','z','y','region'])assert.equal(a[key],b[key]);
    }
  });
}
for(const id of [0,1]){
  test('Hải Minh · hành lang và điểm giao cắt vùng '+id,()=>{
    const world=buildRegion(id),report=survey(world);
    if(!id){
      assert.equal(report.portInBay,false);
      assert.equal(report.yachts.flat().length,2);
      assert.equal(report.approach.find(([,y,h])=>y>=h)[0],150);
      assert.deepEqual(report.proposed.frontier.sort(),['-4/-3/z','-5/-3/z']);
    }
    for(const kind of Object.keys(routes)){
      const leg=inspectLeg(world,kind,id);
      assert.equal(leg.first,null);
      assert.deepEqual(leg.obstructions,[]);
      if(kind==='boat')assert.equal(leg.wet,1464);
    }
  });
}
