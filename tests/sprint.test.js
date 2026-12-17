import test from 'node:test';
import assert from 'node:assert/strict';
import {ghostAt,records,season,startRace,updateRace} from '../src/game/time-trial.js';
import {ahead,nextCell,batchCells} from '../src/game/streaming.js';
import {sceneWindow} from '../src/game/scenery-window.js';

const storage=()=>{let value;return {getItem:()=>value,setItem:(_,s)=>value=s}};
function drive(db,speed=20,month=1){
  const run={route:{main:{points:[{x:0,z:0,at:0},{x:1200,z:0,at:1200}]}},car:{vehicle:{id:'vf3'},datWalkers:new Map()}};
  const r=startRace(run,db,Date.UTC(2026,month-1,2));
  for(let n=0;!r.finished&&n<5000;n++){
    run.progress=run.car.x=145+(n+1)*speed/20;
    updateRace(run,.05,db);
  }
  return r;
}
test('900 m · chia chặng, giữ bóng ma nhanh nhất, giới hạn sáu mùa',()=>{
  const db=storage();
  const r=drive(db);
  assert.ok(r.record);
  assert.deepEqual(r.splits.map(Math.round),[15,15,15]);
  const slow=drive(db,10);
  assert.ok(!slow.record);
  assert.equal(Math.round(slow.best.total),45);
  assert.equal(Math.round(ghostAt(slow.best.trace,15).x),450);
  for(let m=2;m<=7;m++)drive(db,25,m);
  assert.equal(Object.keys(records(db)).length,6);
  assert.equal(records(db)['2026-06'].vf3.trace,undefined);
  assert.equal(season(Date.UTC(2026,0,31,17)), '2026-02');
});
test('Bóng ma · nội suy qua ±π và không chấp nhận nhảy cóc',()=>{
  const a=ghostAt([[0,0,0,3],[1,1,1,-3]],.5);
  assert.ok(Math.abs(a.yaw-Math.PI)<.001);
  assert.ok(drive(storage(),200).error);
});
test('Cảnh · đón trước, chống rung biên và nạp theo đợt',()=>{
  const p={x:-10,z:1,yaw:-Math.PI/2,speed:30};
  assert.equal(ahead(p).x,22);
  assert.equal(ahead({...p,speed:-10}).x,-24);
  const c=nextCell(p);
  assert.equal(nextCell({x:-3,z:0},c),c);
  const area=sceneWindow(1,0);
  let cells=[...sceneWindow(0,0).ids];
  for(const count of [45,48,49]){
    cells=batchCells(cells,area,p);
    assert.equal(cells.length,count);
  }
  assert.equal(batchCells(cells,sceneWindow(20,20),p).length,49);
});
