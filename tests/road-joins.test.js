import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDatExploration} from '../src/dat.js';
import {onPavement,parkingSurface,pavementLift,rampKerbs,smoothJoin} from '../src/game/road-joins.js';

test('road joins ease in and out without changing endpoint slopes',()=>{
  assert.equal(smoothJoin(-1),0);
  assert.equal(smoothJoin(2),1);
  assert.ok(smoothJoin(.001)<.000004 && 1-smoothJoin(.999)<.000004);
});

test('angled parking entrance matches the road, then levels out across both wheel tracks',()=>{
  const base=(x,z)=>.02*x-.015*z;
  for(const angle of [0,.7,-1.8]){
    const p={kind:'lot',x:-16,z:32,angle};
    const surface=parkingSurface(base,[p]);
    for(const u of [-.85,.85])for(const side of [-1,1]){
      const point=v=>[p.x+u*Math.cos(angle)-side*v*Math.sin(angle),p.z+u*Math.sin(angle)+side*v*Math.cos(angle)];
      assert.equal(surface(...point(4.61)),base(...point(4.61)));
      let prev=surface(...point(4.7));
      for(let i=1;i<=470;i++){
        const value=surface(...point(4.7-i*.01));
        assert.ok(Math.abs(prev-value)<.0016);
        if(i>=171)assert.ok(Math.abs(value-base(p.x,p.z))<1e-9);
        prev=value;
      }
    }
  }
});

test('ramps share endpoints with the lowered strip and do not cross the street',()=>{
  const strip=(x,side,lowered=false)=>({x,z:side*6,side,at:x,length:2,lowered,sidewalk:{x,z:side*7,length:2,angle:0}});
  const [a,b,c,d]=rampKerbs([strip(0,1),strip(2,1,true),strip(4,1),strip(0,-1)]);
  assert.equal(a.endHeight,b.startHeight);
  assert.equal(c.startHeight,b.endHeight);
  assert.ok(a.startHeight>a.endHeight && c.endHeight>c.startHeight);
  assert.equal(d.startHeight,d.endHeight);
  assert.ok(onPavement(a,{x:.99,z:7.7}));
  assert.ok(Math.abs(pavementLift(a,a.sidewalk)-.0875)<1e-9);
});

test('generated urban parking spaces and ramps use the shared terrain',()=>{
  const world=generateDatExploration('roads512',['city']);
  assert.ok(world.kerbs.some(k=>k.startHeight!==k.endHeight));
  const lots=world.places.filter(p=>p.kind==='lot');
  assert.ok(lots.length);
  for(const p of lots){
    const level=world.heightAt(p.x,p.z);
    for(const o of p.obstacles)assert.ok(Math.abs(world.heightAt(o.x,o.z)-level)<1e-7);
  }
});

test('both approaches to the centre bay stay clear across four regions',()=>{
  for(const biome of ['city','plains','coast','industry']){
    const world=generateDatExploration('roads512',[biome]);
    const lots=world.places.filter(p=>p.kind==='lot');
    assert.ok(lots.length);
    for(const p of lots){
      const c=Math.cos(p.angle),s=Math.sin(p.angle);
      const raised=world.kerbs.filter(k=>!k.lowered&&Math.hypot(k.x-p.x,k.z-p.z)<8);
      for(const offset of [-.85,.85]){
        let previous,grade;
        for(let i=0;i<=120;i++){
          const v=p.direction*(6-i*.05);
          const x=p.x+offset*c+v*s,z=p.z+offset*s-v*c;
          const height=world.heightAt(x,z);
          if(i){
            const next=(height-previous)/.05;
            assert.ok(Math.abs(next)<.05,p.id);
            if(i>1)assert.ok(Math.abs(next-grade)<.006,p.id);
            grade=next;
          }
          assert.ok(!raised.some(k=>Math.hypot(k.x-x,k.z-z)<.7),p.id);
          previous=height;
        }
      }
    }
  }
});
