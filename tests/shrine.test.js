import test from 'node:test';
import assert from 'node:assert/strict';
import {careerRun,initialProfile} from '../src/game/career.js';
import {clearForPlayer,walk} from '../src/game/on-foot.js';
import {devotion,shrines,shrineZ,togglePrayer,shrineAction} from '../src/game/shrine.js';

const {route,car}=careerRun({...initialProfile(),vehicle:'xforce',owned:['xforce']});
test('Mỗi giáo xứ có một kiểu đài riêng',()=>{
  assert.equal(new Set(route.churches.map(p=>shrines[p.id][1])).size,10);
});
test('Thắp nến trước khi quỳ, cúi đầu rồi đứng lên',()=>{
  assert.equal(devotion(8,0).lit,false);
  assert.equal(devotion(9.5,0).reach,1);
  assert.equal(devotion(10,0).lit,true);
  assert.equal(devotion(20,0).kneel,1);
  assert.equal(devotion(25,0).bow,1);
  assert.equal(devotion(36,0).kneel,0);
  assert.deepEqual(devotion(48,0),devotion(0,0));
});
for(const site of route.churches)test(site.label+' · lối đến đài và đường đi giáo dân',()=>{
  const open=(x,z)=>clearForPlayer(route,car,{x:site.x+x,z:site.z+shrineZ+z});
  assert.ok(!open(0,0));
  for(let z=2;z<=15;z+=.25)assert.ok(open(0,z));
  for(let i=0;i<2;i++)for(let t=0;t<48;t+=.25){
    const {x,z}=devotion(t,i);
    assert.ok(open(x,z),JSON.stringify({x,z,t}));
  }
});
for(const site of route.churches)test(site.label+' · thắp nến và quỳ độc lập',()=>{
  const point=(x,z)=>({x:site.x+x,z:site.z+shrineZ+z,yaw:0});
  const advance=(p,n)=>{
    for(let i=0;i<n;i++)walk(route,{onFoot:p},{},1/60);
  };
  assert.equal(togglePrayer(route,{...point(0,6),bike:{}}),false);
  assert.equal(togglePrayer(route,{...point(0,6),carrying:true}),false);
  assert.equal(togglePrayer(route,point(0,12)),false);
  for(const x of [0,-2,2]){
    const p=point(x,6.4);
    assert.ok(togglePrayer(route,p));
    advance(p,120);
    assert.equal(p.activity.prayer.kneel,1);
    const z=p.z;
    walk(route,{onFoot:p},{throttle:true},.05);
    assert.equal(p.z,z);
    assert.ok(clearForPlayer(route,car,p));
    togglePrayer(route,p);
    advance(p,70);
    assert.equal(p.activity,undefined);
  }
  for(const s of [-1,1]){
    const p=point(s*2.35,2.92);
    assert.equal(site.votives?.[s],undefined);
    assert.ok(togglePrayer(route,p));
    advance(p,30);
    assert.equal(site.votives?.[s],undefined);
    advance(p,120);
    assert.ok(clearForPlayer(route,car,p));
    assert.equal(site.votives[s],true);
    assert.equal(shrineAction(route,p).busy,true);
    togglePrayer(route,p);
    assert.equal(p.activity,undefined);
  }
});
