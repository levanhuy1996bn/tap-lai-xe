import test from 'node:test';
import assert from 'node:assert/strict';
import {syncCloud,personal,importDevice} from '../src/game/cloud.js';

function device(){
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}
function server(){
  const fields={};
  return {rpc(name,{p_patch:patch,p_owner}){
    assert.equal(name,'vdo_sync');
    assert.equal(p_owner,'a');
    return {abortSignal:async()=>{
      const conflicts=[];
      for(const [k,{value,revision}] of Object.entries(patch)){
        const old=fields[k]??{revision:0};
        if(['souvenirs','stamps'].includes(k))fields[k]={revision:old.revision+1,value:{...old.value,...value}};
        else if(revision!==old.revision)conflicts.push(k);
        else fields[k]={value,revision:revision+1};
      }
      return {data:{fields:structuredClone(fields),conflicts}};
    }};
  }};
}
const shirt=personal('vdo:outfit','a'),book=personal('vdo:souvenirs','a');
test('guest data stays separate until explicit import; money never enters a patch',async()=>{
  const a=device(),client=server();
  a.setItem('vdo:outfit','3');
  a.setItem('vdo:career:guest:1','{"balance":99999999}');
  await syncCloud(client,a,'a');
  assert.equal(a.getItem(shirt),null);
  importDevice(a,'a');
  await syncCloud(client,a,'a');
  assert.deepEqual(Object.keys(JSON.parse(a.getItem(personal('cloud-base','a')))),['shirt']);
  assert.equal(a.getItem(personal('vdo:outfit','b')),null);
  assert.equal(a.getItem(shirt),'3');
});
test('offline writes retry; two device conflicts require a choice while collections merge',async()=>{
  const a=device(),b=device(),client=server(),sync=(store,r)=>syncCloud(client,store,'a',r);
  a.setItem(shirt,'0');
  await sync(a);await sync(b);
  a.setItem(shirt,'1');b.setItem(shirt,'2');
  await assert.rejects(syncCloud({rpc(){throw Error('offline')}},b,'a'));
  a.setItem(book,'{"city":true}');
  b.setItem(book,'{"coast":true}');
  await sync(a);
  const result=await sync(b);
  assert.equal(result.conflicts.shirt.value,1);
  assert.equal(result.conflicts.shirt.local,2);
  assert.equal(b.getItem(shirt),'2');
  assert.deepEqual(JSON.parse(b.getItem(book)),{city:true,coast:true});
  await sync(b,{shirt:{use:'local',revision:result.conflicts.shirt.revision}});
  await sync(a);
  assert.equal(a.getItem(shirt),'2');
  a.setItem(shirt,'0');b.setItem(shirt,'3');
  await sync(a);
  await sync(b,{shirt:{use:'cloud'}});
  assert.equal(b.getItem(shirt),'0');
});
test('a response cannot overwrite changes made in flight',async()=>{
  const a=device(),client=server();
  a.setItem(shirt,'1');
  const pending=syncCloud(client,a,'a');
  a.setItem(shirt,'2');
  await pending;
  assert.equal(a.getItem(shirt),'2');
  await syncCloud(client,a,'a');
  const b=device();
  await syncCloud(client,b,'a');
  assert.equal(b.getItem(shirt),'2');
});

test('024 never uploads browser maintenance or accepts a legacy care field',async()=>{
  const store=device(),key='vdo:care:1:a:xforce';
  store.setItem(key,'{"tyres":1}');
  await syncCloud({rpc(name,args){
    assert.deepEqual(args.p_patch,{});
    return {abortSignal:async()=>({data:{fields:{'care:xforce':{value:{tyres:75},revision:3}},conflicts:[]}})};
  }},store,'a');
  assert.equal(store.getItem(key),'{"tyres":1}');
});
