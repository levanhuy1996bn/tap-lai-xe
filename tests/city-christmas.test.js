import test from 'node:test';
import assert from 'node:assert/strict';
import {christmasModel} from '../src/game/christmas.js';
import {plaza,showroom,residence,roofLights,lampLights,parkLights} from '../src/game/city-christmas.js';
import {soundPlace,venueMusic} from '../src/game/street-audio.js';

for(const display of [plaza,showroom,residence])test('Trang trí Giáng sinh · '+display.name,()=>{
  const model=christmasModel({id:'city'},false,false,display);
  for(const geometry of Object.values(model)){
    const points=geometry.attributes.position;
    assert.ok(points.count>0&&points.array.every(Number.isFinite));
    if(display===plaza)for(let i=0;i<points.count;i++){
      if(points.getX(i)>18&&Math.abs(points.getZ(i))<5)assert.ok(points.getY(i)>5.5);
    }
    geometry.dispose();
  }
  assert.equal(model.bulbs.attributes.position.count,model.bulbs.attributes.tint.count);
});

test('Đèn gắn với mái xoay, cột đèn và nền công viên',()=>{
  const dots=[],put=(x,y,z)=>dots.push([x,y,z]);
  roofLights([{kind:'building',angle:Math.PI/2,x:1,z:2,height:4,index:0}],{heightAt:()=>8},8,6,put);
  assert.ok(dots.length>90&&dots.every(([x,y,z])=>Math.abs(x-1)<3.4&&Math.abs(z-2)<4.4&&y>11));
  dots.length=0;
  lampLights({base:{x:25,z:15},angle:.4},10,put);
  assert.ok(dots.every(([x,y,z])=>Math.hypot(x-25,z-15)<1&&y>11));
  dots.length=0;
  parkLights({x:10,z:10,angle:.6,ground:20},put);
  assert.ok(dots.length>500&&dots.every(([x,y,z])=>Number.isFinite(x+z)&&y>20));
});

test('Nhạc chỉ phát tại quảng trường vào buổi tối',()=>{
  const route={district:[]},p={x:-435,z:252};
  const place=soundPlace(route,p,20);
  assert.equal(venueMusic(place.type,20),'carol');
  assert.ok(place.level>0&&place.level<1);
  assert.notEqual(soundPlace(route,p,12)?.type,'plaza');
  assert.notEqual(soundPlace(route,{x:-299,z:255},20)?.type,'plaza');
  assert.equal(soundPlace({},p,20),null);
});
