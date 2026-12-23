import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {calendar,easter,DAY} from '../src/game/liturgical-calendar.js';
import {liturgy} from '../src/game/liturgy.js';
import {stepParish} from '../src/game/parish.js';
import {installChurches} from '../src/game/churches.js';
import {selections} from '../src/game/season-readings.js';

const day=d=>calendar(Date.parse(d));
const at=(date,h)=>({datStartedAt:Date.parse(date)+(h-7)*3600000,datClock:0});
test('Chu kỳ năm A B C và các ngày chuyển lễ',()=>{
  for(const d of ['2024-03-31','2025-04-20','2026-04-05','2027-03-28','2028-04-16','2038-04-25']){
    assert.equal(easter(Number(d.slice(0,4))),Date.parse(d));
    assert.equal(day(d).title,'Chúa nhật Phục sinh');
  }
  assert.equal(day('2026-11-28').cycle,'A');
  assert.equal(day('2026-11-29').cycle,'B');
  assert.equal(day('2027-11-28').cycle,'C');
  assert.equal(day('2026-12-13').tone,'rose');
  assert.equal(day('2026-03-15').tone,'rose');
  assert.equal(day('2026-02-18').season,'Mùa Chay');
  assert.match(day('2026-02-18').title,/Tết/);
  assert.equal(day('2026-02-20').title,'Lễ Tro');
  assert.equal(day('2026-05-17').title,'Chúa Thăng Thiên');
  assert.equal(day('2026-05-24').tone,'red');
  assert.equal(day('2026-06-07').title,'Mình và Máu Thánh Chúa Kitô');
  assert.equal(day('2026-11-01').title,'Các Thánh Nam Nữ');
  assert.match(day('2026-11-15').title,/Tử Đạo/);
  assert.equal(day('2027-04-05').title,'Truyền tin');
  assert.equal(day('2024-12-09').title,'Đức Mẹ Vô Nhiễm Nguyên Tội');
  assert.equal(day('2024-01-08').title,'Chúa Giêsu chịu phép rửa');
});
test('Giờ Việt Nam, vọng Chúa nhật và Tam nhật',()=>{
  assert.match(liturgy(at('2026-07-11',18)).title,/Lễ vọng/);
  assert.equal(liturgy(at('2026-07-12',16)).elapsed,0);
  assert.equal(liturgy(at('2026-04-02',18)).kind,'supper');
  assert.equal(liturgy(at('2026-04-03',15)).chime,null);
  const saturday=liturgy(at('2026-04-04',12));
  assert.deepEqual(saturday.events.map(e=>e.label),['20:00']);
  assert.equal(saturday.next.title,'Canh thức Vượt Qua');
  const vigil=liturgy(at('2026-04-04',20));
  assert.equal(vigil.celebration.season,'Phục sinh');
  assert.equal(liturgy(at('2026-04-05',0)).start,vigil.start);
  for(let d=Date.UTC(2024,0,1);d<Date.UTC(2036,0,1);d+=DAY){
    const c=liturgy({datStartedAt:d,datClock:0});
    assert.ok(c.elapsed>=0&&c.start<c.next.start);
    assert.ok(c.today.title&&!c.today.title.includes('undefined'));
    assert.ok(c.today.week>=0&&c.today.week<=34);
  }
});
test('Các đoạn đọc ngắn nằm trong khung bảy giây',()=>{
  for(const cue of Object.values(selections).flat()){
    const wav=readFileSync('public/audio/'+cue.file+'.wav');
    const seconds=wav.readUInt32LE(wav.indexOf('data')+4)/wav.readUInt32LE(28);
    assert.ok(seconds>1&&seconds<7);
  }
});
const route={objects:[],branchRails:[]};
installChurches(route);
for(const site of route.churches)test(site.id+' · Thương Khó, Canh thức, Phục sinh và Giáng sinh',()=>{
  const visit=(d,h,t)=>{
    const car={...at(d,h),x:site.x,z:site.z-4,datClock:t};
    stepParish(route,car,.05);
    return site.mass;
  };
  for(const t of [0,21,27,62,137,144,152,172,219]){
    const m=visit('2026-04-03',15,t);
    assert.ok(m.passion);
    assert.equal(m.gesture,null);
    assert.equal(m.ritual.host+m.ritual.chalice+m.ritual.offer,0);
    assert.equal(m.audio,null);
  }
  assert.equal(visit('2026-04-04',10,0),null);
  assert.equal(visit('2026-04-04',20,40).cue.file,'reading-easter-2');
  assert.equal(visit('2026-04-05',20,138).ritual.host,1);
  assert.equal(visit('2026-12-06',20,25).cue.file,'reading-advent-0');
  assert.equal(visit('2026-12-24',21,25).cue.title,'Bài đọc · Is 9');
});
test('Lễ vọng giữ nguyên ngày cử hành khi qua nửa đêm',()=>{
  const sat=liturgy(at('2026-12-05',18));
  assert.equal(sat.today.week,1);
  assert.equal(sat.celebration.week,2);
  assert.equal(sat.stamp,'5/12/2026');
  assert.equal(liturgy(at('2026-12-06',0)).start,sat.start);
  assert.equal(liturgy(at('2026-12-24',21)).celebration.season,'Giáng sinh');
});
