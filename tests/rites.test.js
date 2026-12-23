import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installChurches} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {congregationRite,readings} from '../src/game/rites.js';
const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · đoàn rước, phụng vụ Lời Chúa và Thánh Thể',()=>{
  for(const start of [Date.UTC(2026,11,21,11,0),Date.UTC(2026,11,24,14)]){
    const car={x:site.x,z:site.z-5,datStartedAt:start};
    function at(t){
      car.datClock=t;
      stepParish(route,car,.05);
      return site.mass;
    }
    assert.equal(at(0).ritual.servers.length,2);
    assert.ok(at(16).ritual.bow>.9);
    for(const [i,cue] of readings.entries()){
      const mass=at(cue.start+1);
      assert.equal(mass.reading,i);
      assert.equal(mass.pose,i===2?'stand':'sit');
      assert.equal(mass.audio,null);
      assert.equal((i===2?mass.ritual.priest:mass.ritual.reader).x,2.78);
    }
    assert.equal(at(35).ritual.response,true);
    assert.equal(at(46).title,'Bài giảng');
    assert.ok(at(site.readings.end+5).ritual.offer>.9);
    const d=site.duration;
    assert.equal(at(d-96).ritual.host,1);
    assert.equal(at(d-90).ritual.chalice,1);
    assert.equal(at(d-55).invite,true);
    assert.ok(at(d-.1).ritual.priest.z>1);
    assert.ok(at(d-.1).ritual.servers.every(a=>a.z>3));
    assert.equal(at(d),null);
    let prev;
    for(let i=0;i<d*10;i++){
      const {priest,servers,reader}=at(i/10).ritual;
      const actors=[priest,...servers,reader];
      for(const [j,a] of actors.entries()){
        if(prev)assert.ok(Math.hypot(a.x-prev[j].x,a.z-prev[j].z)<.21);
        if(a.z< -18.61&&a.z> -20.09)assert.ok(Math.abs(a.x)>2.1);
        if(a.z> -15&&a.z<0)assert.ok(Math.abs(a.x)<.6);
      }
      prev=actors;
    }
  }
});
test('Lời đọc tiếng Việt kết thúc trước phần kế tiếp',()=>{
  for(const i of readings.keys()){
    const wav=readFileSync('public/audio/reading-'+i+'.wav');
    const seconds=wav.readUInt32LE(wav.indexOf('data')+4)/wav.readUInt32LE(28);
    assert.ok(seconds>3&&seconds<7);
  }
});

test('Dấu Thánh Giá đi từ trán xuống ngực, vai trái rồi vai phải, không lấn sang bài đọc',()=>{
  for(const duration of [234,400]){
    const cue=t=>congregationRite(t,duration-t);
    assert.equal(cue(19),null);
    assert.ok(cue(20.6).cross.high>.99);
    assert.ok(cue(21.4).cross.high<.01);
    assert.ok(cue(22.2).cross.across<-.99);
    assert.ok(cue(23).cross.across>.99);
    for(const t of [24,duration-80,duration-64,duration-12])assert.equal(cue(t),null);
  }
});
