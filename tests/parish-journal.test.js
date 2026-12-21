import assert from 'node:assert/strict';
import test from 'node:test';
import {installChurches,togglePew} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {togglePrayer,stepPrayer,shrineZ,pilgrim} from '../src/game/shrine.js';
import {journal} from '../src/game/parish-journal.js';
import {scopeAccount} from '../src/game/cloud.js';

test('Nhật ký từng giáo xứ và tài khoản, chỉ lưu nến đã sáng và một lần mỗi lễ',t=>{
  const db=new Map();
  const old=globalThis.localStorage;
  globalThis.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
  t.after(()=>{scopeAccount(null);globalThis.localStorage=old});
  const route={objects:[],branchRails:[]};
  installChurches(route);
  for(const site of route.churches){
    const p={x:site.x+2.14,z:site.z+shrineZ+2.62};
    const car={onFoot:p,datStartedAt:Date.UTC(2026,11,21,11,0),datClock:0};
    togglePrayer(route,p);
    stepPrayer(route,p,.4,car);
    assert.deepEqual(journal(site.id),[]);
    stepPrayer(route,p,.6,car);
    stepPrayer(route,p,1,car);
    p.x=site.x+1.18;p.z=site.z-4.25;
    stepParish(route,car,.03);
    assert.equal(journal(site.id).length,1);
    togglePew(route,p);
    stepParish(route,car,.03);
    delete site.loggedService;
    stepParish(route,car,.03);
    assert.deepEqual(journal(site.id).map(r=>r.kind),['mass','light']);
    scopeAccount('other');
    assert.deepEqual(journal(site.id),[]);
    scopeAccount(null);
  }
});
test('Hàng sau luôn có người quỳ và chừa lối giữa',()=>{
  for(let t=0;t<52;t+=.25){
    const crowd=Array.from({length:6},(_,i)=>pilgrim(t,i));
    assert.ok(crowd.some(p=>p.kneel===1));
    assert.ok(crowd.every(p=>Math.abs(p.x)>1&&p.z>7));
  }
});
