import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceStride,idleMotion,strideState} from '../src/game/stride.js';
import {fitSole,soleGround} from '../src/game/sole-ground.js';
import {bankHeight,lakeBank} from '../src/sen-ground.js';

test('idle schedules differ, tuck away during interaction and need a bag for strap adjustment',()=>{
  const a={},b={};
  let different=false,watch=0,strap=0,scan=0;
  for(let i=0;i<1200;i++){
    idleMotion(a,i/60,12,true,true,true,1/60);
    idleMotion(b,i/60,15,true,false,false,1/60);
    if(Math.abs(a.watch-b.watch)>.6)different=true;
    watch=Math.max(watch,a.watch);strap=Math.max(strap,a.strap);scan=Math.max(scan,a.scan);
    assert.equal(b.strap+b.scan,0);
  }
  assert.ok(different&&Math.min(watch,strap,scan)>.9);
  for(let i=0;i<60;i++)idleMotion(a,i/60,12,false,true,true,1/60);
  assert.ok(a.watch+a.strap+a.scan<.001);
});

test('walk, run, turn and stop keep support feet planted',()=>{
  for(const fps of [30,60,120]){
    const state=strideState();
    let x=0,z=0,yaw=0,maxSlide=0,contacts=0;
    for(let i=0;i<fps*5;i++){
      const speed=i<fps*2?1.48:3.9;
      yaw+=.46/fps;
      x-=Math.sin(yaw)*speed/fps;z-=Math.cos(yaw)*speed/fps;
      const prior=state.feet.map(f=>({...f}));
      advanceStride(state,x,z,yaw,1/fps);
      state.feet.forEach((f,j)=>{
        const p=prior[j];
        if(f.contact&&p.contact&&i>fps/2){
          contacts++;
          maxSlide=Math.max(maxSlide,Math.hypot(f.x-p.x,f.z-p.z));
        }
      });
    }
    assert.ok(contacts>fps*3&&maxSlide<.0001,'slide '+maxSlide);
    assert.ok(state.run>.9);
    for(let i=0;i<fps;i++)advanceStride(state,x,z,yaw,1/fps);
    assert.ok(state.speed<.001&&state.run<.001);
    advanceStride(state,300,550,-Math.PI,1/fps);
    assert.ok(state.feet.every(f=>Math.abs(f.forward)<.001));
  }
});

test('each foot follows slope or rests flat on the high edge of a stair',()=>{
  const f={x:0,z:0};
  fitSole(f,0,(_,z)=>-.2*z,null,0,1);
  assert.ok(Math.abs(f.pitch-Math.atan(.2))<1e-6);
  fitSole(f,0,(_,z)=>z<0?.15:0,null,0,1);
  assert.equal(f.pitch,0);assert.equal(f.height,.15);
});
test('shoreline ground agrees with rendered triangle centres and respects region',()=>{
  const g=lakeBank(),p=g.attributes.position;
  for(let i=0;i<g.index.count;i+=3){
    const ids=g.index.array.subarray(i,i+3);
    const avg=key=>ids.reduce((a,id)=>a+p[key](id),0)/3;
    const h=bankHeight(avg('getX'),avg('getZ'));
    assert.ok(Math.abs(h-avg('getY'))<.00001);
  }
  const route={heightAt:()=>0,kerbs:[],district:true};
  const y=soleGround(route);
  assert.ok(y(-480,301)>.15);
  route.district=false;
  assert.equal(y(-480,301),.026);
  g.dispose();
});

test('pavement lift and parish stair samples follow the real scene functions',()=>{
  const route={heightAt:()=>0,kerbs:[{x:0,z:0,sidewalk:{x:0,z:0,length:3,angle:0}}],
    churches:[{x:0,z:0,houses:[{key:'A',x:64,z:-9}]}]};
  const ground=soleGround(route);
  assert.ok(ground(0,0)>.12);
  assert.equal(ground(0,1),.026);
  assert.ok(ground(64,-9.15)>ground(64,-8.85));
  assert.ok(ground(64,-9)>1);
});

test('Hồ Sen giữ chân trên mặt lát cạnh ghế và trở về mặt đường ngoài bó vỉa',()=>{
  const ground=soleGround({district:[],kerbs:[],heightAt:()=>0});
  assert.equal(ground(-466.6,242.1),.14);
  assert.equal(ground(-466.6,246),.026);
  assert.equal(ground(-380,258),.14);
  assert.equal(ground(-420,242),.026);
});
