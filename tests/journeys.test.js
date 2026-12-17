import test from 'node:test';
import assert from 'node:assert/strict';
import {findStops,journeyKey,readJourneys,seasonAt,seasonBook,collectSeason} from '../src/game/journeys.js';
import {scopeAccount} from '../src/game/cloud.js';

test('search folds Vietnamese, matches words and ranks distinct stops by distance',()=>{
  const places=[12,3,3,NaN].map(x=>({label:'Cà phê đường phố',stop:{x,z:0}}));
  assert.deepEqual(findStops(places,'DUONG ca',{x:0,z:0}).map(p=>p.distance),[3,12]);
});
test('map aliases match career job names',()=>{
  const origin={x:0,z:0};
  for(const [kind,label,q] of [['energy','Xăng & sạc','tram xang'],['energy','Xăng & sạc','trạm sạc'],['showroom','Phòng trưng bày','showroom'],['depot','Kho hàng','kho cong nghiep']]){
    assert.equal(findStops([{kind,label,stop:origin}],q,origin).length,1);
  }
});
test('routes are scoped by world and account, malformed stops ignored',t=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  t.after(()=>{scopeAccount(null);delete globalThis.localStorage});
  const route={seed:'test',regions:['city']},key=journeyKey(route);
  const good={name:'Đi biển',stops:[{x:1,z:5,label:'Bến'}]};
  data.set(key,JSON.stringify([{},good,{name:'bad',stops:[{x:'0',z:0}]}]));
  assert.deepEqual(readJourneys(key),[good]);
  assert.notEqual(journeyKey({...route,regions:['coast']}),key);
  assert.notEqual(journeyKey({...route,seed:'another'}),key);
  assert.ok(collectSeason('Phố ánh sáng'));
  assert.ok(collectSeason('Phố ánh sáng'));
  assert.deepEqual(seasonBook(),['Phố ánh sáng']);
  scopeAccount('other');
  assert.deepEqual(seasonBook(),[]);
  assert.notEqual(journeyKey(route),key);
});
test('season changes at midnight in Vietnam',()=>{
  assert.equal(seasonAt(Date.parse('2026-12-31T16:59:59Z')).name,'Phố ánh sáng');
  assert.equal(seasonAt(Date.parse('2026-12-31T17:00:00Z')).name,'Hội hoa xuân');
});
