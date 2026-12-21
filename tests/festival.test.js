import test from 'node:test';
import assert from 'node:assert/strict';
import {festival,groupPose,venues,boom,score,fuse,launches} from '../src/game/festival.js';
import {islands,yachtPose} from '../src/game/islands.js';
import {cabinPose,loopSeconds} from '../src/game/sky-loop.js';

test('Night festival follows local simulation time and stops at 23:00',()=>{
  assert.ok(festival(12).day&&!festival(12).open);
  assert.ok(festival(19.5).open&&!festival(19.5).active);
  for(const h of [20,21,22]){
    assert.equal(festival(h).time,0);
    assert.ok(festival(h+.499).active);
    assert.ok(!festival(h+.5).active);
    assert.equal(boom(h,venues[0]),0);
    assert.ok(boom(h+(fuse+.5)/40,venues[0])>0);
  }
  assert.ok(score.at(-1)[0]+fuse+3<=20);
  assert.ok(!festival(23).open&&!festival(0).active);
  assert.equal(boom(20.1,{x:0,z:0}),0);
});
test('Every island, yacht leg and cable segment over the bay is within show range',()=>{
  function covered(p){
    assert.ok(launches.some(([x,,z])=>Math.hypot(p.x-x,p.z-z)<405));
  }
  islands.forEach((a,i)=>{
    covered(a);
    for(let t=0;t<=60;t++)covered(yachtPose(i,t));
  });
  for(let age=0;age<loopSeconds;age++){
    const p=cabinPose(age);
    if(p.x< -750)covered(p);
  }
});
test('Families play, friends pose, crowds gather then disperse at each venue',()=>{
  for(const v of venues){
    assert.equal(groupPose(v,0,null,1).game,'ball');
    assert.equal(groupPose(v,1,null,1).game,'selfie');
    assert.ok(!groupPose(v,2,null,1));
    assert.ok(groupPose(v,5,-7,1).travel);
    for(let i=0;i<8;i++)assert.ok(groupPose(v,i,10,1).cheer);
    assert.ok(groupPose(v,5,25,1).travel);
  }
});
