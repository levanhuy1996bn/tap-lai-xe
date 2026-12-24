import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialProfile,guestKey,readGuest,resetGuest,guestAction,careerRun,market} from '../src/game/career.js';

function storage(value){
  const map=new Map();
  if(value!==undefined)map.set(guestKey,typeof value==='string'?value:JSON.stringify(value));
  return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
}
const without=(...keys)=>{const p=initialProfile();for(const key of keys)delete p[key];return p};
function playable(p){
  market(p);careerRun(p);
  const next=guestAction(p,'attendance');
  assert.ok(Number.isFinite(next.balance));
  assert.equal(next.revision,p.revision+1);
}

test('139.2 · Bản lưu cũ thiếu trường vẫn chơi được và giữ ví',()=>{
  for(const p of [without('revision'),without('xp'),without('vehicle'),without('homes','home'),without('history','paints')]){
    p.balance=37581;
    const read=readGuest(storage(p));
    assert.equal(read.balance,37581);
    assert.deepEqual([read.history,read.paints,read.homes],[[],{},'home' in p?['room']:[]]);
    playable(read);
  }
});

test('139.2 · Xe đã gỡ chuyển sang xe còn dùng được, không xóa danh sách sở hữu',()=>{
  let p=readGuest(storage({...initialProfile(),owned:['xe-cu','vf3'],vehicle:'xe-cu',active:{id:'a',kind:'paper',status:'accepted',start:0,end:1}}));
  assert.equal(p.vehicle,'vf3');
  assert.deepEqual(p.owned,['xe-cu','vf3']);
  assert.equal(p.active,null);
  playable(p);
  p=readGuest(storage({...initialProfile(),owned:['xe-cu'],vehicle:'xe-cu'}));
  assert.equal(p.vehicle,initialProfile().vehicle);
  assert.ok(p.owned.includes('xe-cu')&&p.owned.includes(p.vehicle));
  playable(p);
});

test('139.2 · Công việc đã gỡ được bỏ, việc đang làm và người đi bộ giữ nguyên',()=>{
  const p=readGuest(storage({...initialProfile(),active:{id:'a',kind:'viec-cu',status:'accepted',start:0,end:1}}));
  assert.equal(p.active,null);
  playable(p);
  const working=guestAction(initialProfile(),'accept','paper','job-1');
  assert.deepEqual(readGuest(storage(working)),JSON.parse(JSON.stringify(working)));
  const walker={...initialProfile(),owned:[],vehicle:null};
  assert.deepEqual(readGuest(storage(walker)),walker);
});

test('139.2 · Bản hỏng báo lỗi riêng và không bị ghi đè khi đọc',()=>{
  for(const raw of ['{"balance":1','','[]','5','{}',JSON.stringify(without('balance')),JSON.stringify(without('owned'))]){
    const s=storage(raw);
    assert.throws(()=>readGuest(s),{code:'GUEST_SAVE'});
    assert.equal(s.map.get(guestKey),raw);
    assert.equal(s.map.size,1);
  }
});

test('139.2 · Tạo hồ sơ mới giữ bản cũ, dừng lại nếu không sao lưu được',()=>{
  const s=storage('{"balance":1');
  resetGuest(s,1000);
  assert.equal(s.map.get(guestKey+':backup:1000'),'{"balance":1');
  assert.deepEqual(readGuest(s),initialProfile());
  const full=storage('{"balance":1');
  full.setItem=()=>{throw Error('QuotaExceededError')};
  assert.throws(()=>resetGuest(full));
  assert.equal(full.map.get(guestKey),'{"balance":1');
});

test('139.2 · Màn lỗi có lối tạo hồ sơ mới',()=>{
  const source=readFileSync(new URL('../src/career.jsx',import.meta.url),'utf8');
  assert.match(source,/damaged&&<>.*onClick=\{startOver\}/);
});
