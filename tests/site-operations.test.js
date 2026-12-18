import test from 'node:test';
import assert from 'node:assert/strict';
import {operationAt,workFraction,workProgress,pouringProgress} from '../src/game/site-operations.js';

test('Phase 46 · action order and checkpoint boundaries',()=>{
  for(const [kind,sites] of Object.entries({
    tipper:[['scoop','swing','load'],['dump','roll']],
    mixer:[['fill'],['pour','level']],
    rice:[['harvest','plough'],[]]
  })){
    let cursor;
    for(const [completed,expected] of sites.entries()){
      const active={kind,id:'trip',status:'picked_up',completed};
      assert.equal(operationAt({...active,status:'accepted'},cursor),null);
      if(!expected.length)assert.equal(operationAt(active,cursor),null);
      for(const [i,type] of expected.entries()){
        const op=operationAt(active,cursor);
        assert.equal(op.type,type);
        assert.equal(op.index,i);
        assert.equal(op.count,expected.length);
        assert.equal(!!op.next,i<expected.length-1);
        const car={operation:op,workingAt:300};
        assert.equal(workProgress(car,0),0);
        assert.equal(workFraction(car,type,300+op.duration/2),.5);
        assert.equal(workProgress(car,300+op.duration*2),1);
        if(['level','roll'].includes(type))assert.equal(pouringProgress(car,300),1);
        cursor=op.next;
        assert.equal(operationAt({...active,id:'other'},cursor).index,0);
        assert.equal(operationAt({...active,completed:completed+1},cursor)?.index??0,0);
      }
    }
  }
  assert.equal(operationAt({kind:'sweep',status:'picked_up',completed:0}),null);
  assert.equal(workProgress({workingAt:100},1700),.5);
});

import {workPose} from '../src/game/site-operations.js';
import {construction} from '../src/game/construction.js';
import {generateDatExploration} from '../src/dat.js';

test('Phase 46 · equipment stays clear of traffic and fences at both work yards',()=>{
  const route=generateDatExploration('vdo3',['city','industry','plains','coast']);
  for(const [i,site] of construction.tipper.sites.entries()){
    const original={...site};
    const pose=workPose(site,i===0);
    for(let x=-6;x<=6;x+=2)for(let z=-6;z<=6;z+=2){
      const p={x:pose.x+x,z:pose.z+z};
      assert.ok(!route.pavement(p));
      assert.ok(!route.branchRails.some(r=>Math.hypot(p.x-r.x,p.z-r.z)<1.2));
    }
    assert.deepEqual(site,original);
  }
});
