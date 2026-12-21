import test from 'node:test';
import assert from 'node:assert/strict';
import {stations,guest} from '../src/game/winter-guests.js';
import {ridePose,rideTime} from '../src/game/winter.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
for(const r of stations){
  test(r.name+' · khách đi qua quầy vé, xếp hàng và trở lại sau chuyến',()=>{
    for(let i=0;i<r.seats;i++){
      const states=new Set();
      let last=guest(r,i,0);
      for(let frame=1;frame<=5*r.period*20;frame++){
        const p=guest(r,i,frame/20);
        states.add(p.phase);
        assert.ok(Number.isFinite(p.yaw)&&p.y>=0&&(r.zone?Math.abs(p.x-r.x)<9&&Math.abs(p.z-r.z)<15:r.id==='cable'&&p.phase==='ride'||Math.abs(p.x)<37&&Math.abs(p.z)<63));
        if(p.phase!=='ride'&&last.phase!=='ride')assert.ok(distance(p,last)<.45,r.id+' '+frame/20+' '+last.phase+' → '+p.phase);
        last=p;
      }
      for(const phase of ['ticket','queue','ticketed','wait','board','ride','exit','return'])assert.ok(states.has(phase),phase);
    }
  });
  test(r.name+' · mỗi ghế một người, chừa chỗ cho người chơi',()=>{
    for(let t=5;t<r.period;t+=.1){
      const guests=Array.from({length:5*r.seats},(_,i)=>guest(r,i,t));
      const passengers=guests.filter(p=>p.phase==='ride');
      assert.equal(passengers.length,r.seats);
      assert.ok(guests.filter(p=>p.phase==='ticket').length<=1);
      const occupied=[ridePose(r.id,rideTime(r,t))];
      for(const p of passengers){
        assert.ok(occupied.every(q=>distance(p,q)>.45));
        occupied.push(p);
      }
    }
  });
}

test('Quầy vé phục vụ lần lượt, khách sau giữ khoảng cách',()=>{
  for(const r of stations){
    for(let t=0;t<r.period;t+=.1){
      const line=Array.from({length:5*r.seats},(_,i)=>guest(r,i,t))
        .filter(p=>p.phase==='queue'||p.phase==='ticket');
      for(let i=0;i<line.length;i++)for(let j=0;j<i;j++){
        assert.ok(distance(line[i],line[j])>.6,r.id+' '+t);
      }
    }
  }
});
