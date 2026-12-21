import test from 'node:test';
import assert from 'node:assert/strict';
import {installChurches} from '../src/game/churches.js';
import {stepParish} from '../src/game/parish.js';
import {community,duty,greetings} from '../src/game/parish-life.js';
import {rectangleFootprint,overlapsFootprint} from '../src/driving.js';
import {statSync} from 'node:fs';
const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · lịch trực, vị trí và lời chào',()=>{
  const {actors,delay}=community(site);
  assert.equal(actors.length,3);
  assert.equal(duty('priest',6,-1,delay),null);
  assert.equal(duty('priest',11,4,delay),'welcome');
  assert.equal(duty('sister',9,0,delay),'flowers');
  assert.equal(duty('helper',15,0,delay),'sweep');
  for(const a of actors)assert.equal(duty(a.role,23,90,delay),null);
  const p={x:site.x-3,z:site.z+5};
  const car={onFoot:p,datStartedAt:Date.UTC(2026,11,21,10),datClock:0};
  const advance=n=>{
    for(let i=0;i<n;i++){
      stepParish(route,car,.05);
      car.datClock+=.05;
      for(const a of site.life.actors)if(a.job){
        const body=rectangleFootprint(site.x+a.x,site.z+a.z,0,.48,.48);
        assert.ok(!site.walls.some(w=>overlapsFootprint(body,w.footprint)),a.name+' '+a.x+' '+a.z);
      }
    }
  };
  advance(12);
  const life=site.life;
  assert.equal(life.speech.actor.role,'sister');
  assert.equal(life.speech.line,greetings[life.speech.actor.clip]);
  advance(220);
  assert.equal(life.speech,null);
  p.x=site.x+3;p.z=site.z+9;
  advance(16);
  assert.equal(life.speech.actor.role,'helper');
  car.datClock=40;
  advance(1);
  assert.equal(life.actors[0].job,null);
  car.datClock=274;p.z=site.z+3;
  advance(100);
  assert.equal(life.speech.actor.role,'priest');
  car.onFoot=null;car.x=site.x;car.z=site.z+4;
  advance(1);
  assert.equal(life.speech,null);
});
test('Mỗi nhân vật có lời chào cục bộ',()=>{
  for(const site of route.churches)for(const a of community(site).actors)
    assert.ok(statSync('public/audio/parish-life/'+a.clip+'.mp3').size>4000);
});
