import test from 'node:test';
import assert from 'node:assert/strict';
import {partyRoute,partyProgress,partyRegion,partySeat} from '../src/game/travel-party.js';

test('hai ghế cùng hàng trên cả bốn chặng, chiều về đảo ngược điểm đón',()=>{
  for(const mode of ['coach','air'])for(const row_no of [1,2]){
    const r={mode,row_no,island:true};
    const stops=['Bắc Thành','Hải Minh','Vịnh Ngọc','Hải Minh','Bắc Thành'];
    for(let leg=0;leg<4;leg++){
      r.leg=leg;
      assert.equal(partyRegion(r,0),stops[leg]);
      assert.equal(partyRegion(r,1),stops[leg+1]);
      assert.equal(partyRoute(r).back,leg>=2);
      assert.equal(partySeat(r,0),'Người lái');
      const seats=[partySeat(r,1),partySeat(r,2)];
      assert.deepEqual(seats,leg===1||leg===2?(row_no===1?['A1','A2']:['B1','B2']):
        mode==='air'?[row_no+'A',row_no+'B']:[String(row_no*2-1),String(row_no*2)]);
    }
  }
});
test('tuyến thẳng về Bắc Thành, không nối tàu',()=>{
  const r={mode:'coach',leg:1,island:false};
  assert.deepEqual(partyRoute(r),{mode:'coach',from:'Hải Minh',to:'Bắc Thành',back:true,last:1});
  assert.equal(partyRegion(r,.5),'Trạm Bến Gió');
});
test('đồng hồ cục bộ theo mốc máy chủ, khóa nội suy khi mất mạng hoặc bàn giao',()=>{
  const r={received:400,pace:50,elapsed:10000,duration:24000,phase:'moving'};
  assert.equal(partyProgress(r,4400),.5);
  assert.equal(partyProgress(r,90000),13000/24000);
  r.phase='paused';
  assert.equal(partyProgress(r,90000),10000/24000);
  r.phase='moving';r.elapsed=23500;
  assert.equal(partyProgress(r,3000),1);
});
