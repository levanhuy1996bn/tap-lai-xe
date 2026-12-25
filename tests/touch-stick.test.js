import test from 'node:test';
import assert from 'node:assert/strict';
import {stickInput,stickVector,strollPace,trailOrigin} from '../src/game/touch-stick.js';
import {jump,walk} from '../src/game/on-foot.js';

test('cần xoay có vùng chết, đủ lực ở vành và đổi trục đúng chiều',()=>{
  assert.equal(stickVector(3,-4),null);
  const up=stickVector(0,-54);
  assert.equal(up.force,1);assert.ok(up.y===1&&!up.x);
  const right=stickInput(stickVector(40,0));
  assert.ok(right.right>0&&!right.left&&!right.throttle&&!right.brake);
});
test('ngón tay trượt quá vành thì kéo đế theo',()=>{
  const o=trailOrigin({x:0,y:0},200,0,50);
  assert.ok(Math.abs(o.x-135)<1e-9);
  assert.equal(stickVector(100-o.x,0,50).x<0,true);
});
test('xe hai bánh đi theo hướng đẩy, kéo xuống thì phanh',()=>{
  const bike={side:0};
  const ahead=stickInput(stickVector(0,-54),bike);
  assert.ok(ahead.throttle===1&&!ahead.left&&!ahead.right&&!ahead.pushBack);
  const corner=stickInput(stickVector(54,0),bike);
  assert.ok(corner.right===1&&corner.throttle>0&&corner.throttle<.5);
  const stop=stickInput(stickVector(0,54),bike);
  assert.ok(stop.pushBack&&!stop.throttle);
});
test('đẩy nhẹ là đi, đẩy hết là chạy, tốc độ tăng liền mạch',()=>{
  let last=0;
  for(let f=.01;f<=1;f+=.01){const v=strollPace(f,1.65,4.65);assert.ok(v>=last-1e-9&&v-last<.8);last=v}
  assert.equal(strollPace(1,1.65,4.65),4.65);
  assert.ok(Math.abs(strollPace(.5,1.65,4.65)-1.65)<1e-9);
});
test('dấu cách nhảy lên rồi chạm đất, không nhảy đôi và không nhảy khi đang bơi',()=>{
  const route={main:[],churches:[],heightAt:()=>0,obstacles:[],objects:[],exploration:null};
  const p={x:0,z:0,yaw:0,facing:0,distance:0},car={onFoot:p,datClock:5,x:20,z:20};
  assert.equal(jump(car),true);
  assert.equal(jump(car),false);
  let top=0,time=0;
  while(p.hop&&time<2){
    p.resting=undefined;
    walk(route,car,{},1/60);
    top=Math.max(top,p.hop?.y??0);time+=1/60;car.datClock+=1/60;
  }
  assert.ok(top>.5&&top<.7,`cao ${top}`);
  assert.ok(time>.5&&time<.75,`lâu ${time}`);
  car.datClock+=1;p.water={depth:1};
  assert.equal(jump(car),false);
});
